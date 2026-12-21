// node docs/plans/interaction-redesign/checks/scan.cjs --output /tmp/interaction-scan.json
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const { startReleaseServer } = require('../../../../tests/browser/release-server.js');

const root = path.resolve(__dirname, '../../../..');
const viewport = { width: 320, height: 800 };

// 在页面中调用。只观察加载后的初态，不展开、滚动或作答。
function measure() {
  const visible = element => element.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })
    && element.offsetWidth > 0 && element.offsetHeight > 0;
  const shown = selector => [...document.querySelectorAll(selector)].filter(visible);
  const count = text => Array.from(text.replace(/\s/gu, '')).length;
  const blocks = shown('p,li');
  const controls = shown('div.tab,div.mode-btn,div.quiz-opt');
  const html = document.documentElement;
  return {
    chars: count(document.body.innerText),
    longest: blocks.reduce((max, e) => Math.max(max, count(e.innerText)), 0),
    height: html.scrollHeight,
    width: html.scrollWidth,
    clientWidth: html.clientWidth,
    divs: controls.length,
    unmarked: controls.filter(e => e.tabIndex < 0 && !e.hasAttribute('role')).length,
    native: shown('button,input,select,textarea').length,
    live: document.querySelectorAll('[aria-live],[role=status],[role=alert]').length,
  };
}

async function observe(browser, site, topic) {
  const context = await browser.newContext({ viewport, locale: 'zh-CN' });
  try {
    await context.route('**/*', route => route.request().url().startsWith(site.base)
      ? route.continue() : route.abort());
    const page = await context.newPage();
    const response = await page.goto(new URL(topic, site.base).href, { waitUntil: 'load' });
    if (!response?.ok()) throw new Error(topic + ' HTTP ' + response?.status());
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    return { path: topic, ...await page.evaluate(measure) };
  } finally {
    await context.close();
  }
}

function summarize(rows) {
  const summary = {
    topics: rows.length,
    overflowPages: rows.filter(row => row.width > row.clientWidth).length,
    unmarkedPages: rows.filter(row => row.unmarked).length,
    unmarkedDivs: rows.reduce((total, row) => total + row.unmarked, 0),
  };
  for (const field of ['chars', 'longest', 'height']) {
    const values = rows.map(row => row[field]).sort((a, b) => a - b);
    const percentile = p => values[Math.ceil(values.length * p) - 1];
    summary[field] = { p50: percentile(0.5), p75: percentile(0.75), p90: percentile(0.9), max: values.at(-1) };
  }
  return summary;
}

async function main() {
  const [flag, output, ...extra] = process.argv.slice(2);
  if (flag !== '--output' || !output || extra.length) throw new Error('请用 --output 指定新的 JSON 文件路径');
  const file = path.join(root, 'docs/assessments/page-inventory.json');
  const topics = JSON.parse(await fs.readFile(file, 'utf8')).pages
    .filter(row => row.kind === 'topic').map(row => row.path);
  const site = await startReleaseServer();
  let browser;
  try {
    const release = await (await fetch(site.base + 'release-version.json')).json();
    browser = await chromium.launch(process.env.KV_CHROMIUM_PATH
      ? { executablePath: process.env.KV_CHROMIUM_PATH } : {});
    const rows = [];
    for (let i = 0; i < topics.length; i += 2) {
      rows.push(...await Promise.all(topics.slice(i, i + 2).map(topic => observe(browser, site, topic))));
    }
    const report = {
      release, chromium: browser.version(), viewport,
      scope: '本地发布包。逐个主题使用新的 zh-CN 桌面浏览器上下文，阻断站外请求。load 后等两帧，未交互。',
      fields: {
        chars: 'body.innerText 去掉空白后的 Unicode 码点数，含导航和控件文字，含首屏以下内容，不含画布像素文字。',
        longest: '可见 p 或 li 中单项 innerText 去空白后最长码点数，包含嵌套项。无此类元素记零。',
        height: '根元素 scrollHeight，CSS 像素。width 和 clientWidth 分别取根元素 scrollWidth 和 clientWidth。',
        divs: '可见 div.tab、div.mode-btn、div.quiz-opt 总数。unmarked 为其中 tabIndex < 0 且无 role 的数量。',
        native: '可见 button、input、select、textarea 总数，含禁用控件。',
        live: '含 aria-live、role=status 或 role=alert 的元素数，含隐藏节点。',
      },
      limits: '分位数取升序第 ceil(n × p) 项。首态长度和标记用于筛查，不能推出必读量、完成时间或键盘和读屏可用性。',
      summary: summarize(rows), rows,
    };
    await fs.writeFile(output, JSON.stringify(report) + '\n', { flag: 'wx' });
    console.log(report.summary);
  } finally {
    try { await browser?.close(); } finally { await site.close(); }
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
