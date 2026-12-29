// 从仓库根目录运行 node docs/plans/interaction-redesign/checks/journeys.cjs
// 只记录观察值。退出成功表示探针运行完毕，交互质量仍需对照验收条件判断。
const { chromium } = require('playwright');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const root = path.resolve(__dirname, '../../../..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    const file = await fs.realpath(path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname)));
    const type = types[path.extname(file)];
    if (!type || !file.startsWith(root + path.sep)) throw new Error('Outside site');
    res.setHeader('Content-Type', type);
    res.end(await fs.readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});

async function observe(browser, baseURL, width) {
  const viewport = { width, height: 800 };
  const context = await browser.newContext({ baseURL, viewport, hasTouch: width === 320 });
  const p = await context.newPage();
  p.setDefaultTimeout(5000);
  const report = { viewport, pageErrors: [] };
  p.on('pageerror', error => report.pageErrors.push(error.message));
  const press = selector => width === 320 ? p.locator(selector).tap() : p.locator(selector).click();
  const search = term => p.fill('#site-query', term);
  async function open(term, target) {
    await p.goto('/');
    await search(term);
    const exact = `#site-results a[href="${target}"]`;
    const deepLink = `#site-results a[href^="${target}#"]`;
    const exactCount = await p.locator(exact).count();
    if (exactCount === 1) {
      await press(exact);
    } else if (exactCount === 0 && await p.locator(deepLink).count() === 1) {
      await press(deepLink);
    } else {
      throw new Error(`Expected one exact topic result or one deep link for ${target}, found ${exactCount} exact results`);
    }
    await p.waitForURL(url => url.pathname === '/' + target);
    return p.evaluate(() => ({ path: location.pathname + location.hash,
      scrollWidth: document.documentElement.scrollWidth }));
  }
  try {
    await p.goto('/');
    report.home = {};
    for (const term of ['人工智能', '计算机', '计算机与人工智能', '二次函数描点', '对称轴', '二次函数']) {
      await search(term);
      report.home[term] = await p.locator('#site-results a').evaluateAll(links => ({
        count: links.length, sample: links.slice(0, 4).map(a => a.getAttribute('href'))
      }));
    }
    await search('');
    await p.selectOption('#site-subject', 'ai');
    report.home.aiFilterCount = await p.locator('#site-results a').count();

    const math = report.math = await open('二次函数', 'math/middle/quadratic-function.html');
    math.titleTopPx = await p.locator('#qpTitle').evaluate(n => Math.round(n.getBoundingClientRect().top + scrollY));
    math.shortcuts = await p.locator('a[href$="#quadraticPlot"]').count();
    await p.selectOption('#qpCase', '1');
    const values = [0, -5, 1, 3, 1];
    for (const [i, y] of values.entries()) await p.fill('#qpY' + i, String(y));
    await p.fill('#qpAxis', '1');
    await p.selectOption('#qpOpening', 'down');
    await press('#qpCheck');
    math.wrong = await p.evaluate(() => ({ feedback: document.querySelector('#qpFeedback').innerText,
      focused: document.activeElement.id, invalid: document.querySelectorAll('#quadraticPlot [aria-invalid=true]').length }));
    await p.fill('#qpY0', '-15');
    await press('#qpCheck');
    math.correct = { feedback: await p.innerText('#qpFeedback'), curves: await p.locator('#qpGraph polyline').count(),
      storageKeys: await p.evaluate(() => Object.keys(localStorage)) };

    const chem = report.chemistry = await open('滴定分析', 'chemistry/uni/07-titration.html');
    chem.tabOrder = [];
    for (let i = 0; i < 12; i++) {
      await p.keyboard.press('Tab');
      chem.tabOrder.push(await p.evaluate(() => document.activeElement.id || document.activeElement.innerText.slice(0, 12)));
    }
    const readings = () => p.locator('#currentVol, #currentPH, #titrationProgress').evaluateAll(nodes =>
      Object.fromEntries(nodes.map(n => [n.id, n.textContent])));
    chem.initial = await readings();
    await press('#startTitrate');
    await p.waitForFunction(() => Number(document.querySelector('#currentVol').textContent) > 1);
    await press('#resetTitrate');
    chem.reset = await readings();
    await press('[data-section=indicator]');
    await press('[data-section=calc]');
    chem.calculations = [];
    for (const [volume, concentration] of [['50', '0.1'], ['50', '0'], ['', '0.1'], ['-4', '0.1']]) {
      await p.fill('#stdVol', volume);
      await p.fill('#unkConc', concentration);
      const disabled = await p.isDisabled('#calcBtn');
      if (!disabled) await press('#calcBtn');
      chem.calculations.push({ volume, concentration, disabled, displayed: await p.innerText('#calcResult') });
    }
    await press('[data-section=quiz]');
    chem.tabIndices = await p.locator('.tab, .mode-btn, .quiz-opt').evaluateAll(ns => ns.map(n => n.tabIndex));
    const completion = () => p.evaluate(() => ({ mark: document.querySelector('#done-mark').textContent,
      saved: !!JSON.parse(localStorage.getItem('kv-chemistry-uni-progress') || '{}')['07-titration'] }));
    chem.feedback = [];
    for (const [i, choice] of [2, 2, 1, 2, 2].entries()) {
      if (i) await press('#quizNext');
      await press(`#quizOptions > :nth-child(${choice})`);
      chem.feedback.push(await p.innerText('#quizFeedback'));
    }
    chem.firstPass = await completion();
    for (let i = 0; i < 4; i++) await press('#quizPrev');
    await press('#quizOptions > :nth-child(2)');
    chem.afterRevisit = await completion();

    const ai = report.ai = await open('回答核验', 'ai/middle/output-verification.html');
    async function answer(claim, value) {
      await p.focus(`input[name="claim-${claim}"][value="${value}"]`);
      await p.keyboard.press('Space');
    }
    async function submit() {
      await p.getByRole('button', { name: '核对我的判断' }).focus();
      await p.keyboard.press('Enter');
      return p.evaluate(() => ({ status: document.querySelector('#result-status').innerText,
        focused: document.activeElement.name, saved: localStorage.getItem('kv-ai-middle-progress') }));
    }
    for (const claim of ['size', 'distance', 'moons']) await answer(claim, 'supports');
    ai.missing = await submit();
    await answer('life', 'insufficient');
    ai.wrong = await submit();
    ai.wrong.evidence = await p.innerText('#feedback-distance');
    await answer('distance', 'contradicts');
    ai.correct = await submit();

    const pyth = report.pythagorean = await open('勾股定理', 'math/middle/pythagorean-theorem.html');
    const mathProgress = () => p.evaluate(() => ({
      steps: typeof _progressDone === 'undefined' ? null : Array.from(_progressDone),
      saved: !!JSON.parse(localStorage.getItem('kv-math-progress-v2') || '{}')['middle:pythagorean-theorem']
    }));
    pyth.initial = await mathProgress();
    await press('[data-panel="apply"]');
    pyth.openApplication = await mathProgress();
    await p.fill('#appAnswerInput', '4');
    await press('#appCheck');
    pyth.answerOnly = await mathProgress();
    pyth.answerOnly.feedback = await p.innerText('#appFeedback');
    await p.reload();
    pyth.afterReload = await mathProgress();

    // 只在临时浏览器上下文中模拟物理进度写入失败。
    await p.addInitScript(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'kv-physics-middle-progress') throw new DOMException('blocked', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    });
    const lever = report.lever = await open('简单机械', 'physics/middle/simple-machines.html');
    await press('#leverModeFree');
    const leverState = () => p.evaluate(() => {
      const value = selector => Number(document.querySelector(selector).value);
      return {
        focus: document.activeElement.id || document.activeElement.tagName,
        pivot: value('#leverFreePivot'),
        f1: value('#leverFreeForceLeft'), f2: value('#leverFreeForceRight'),
        l1: value('#leverFreeArmLeft'), l2: value('#leverFreeArmRight'),
        differenceNm: Number(document.querySelector('#leverFreeMomentLeft').textContent) -
          Number(document.querySelector('#leverFreeMomentRight').textContent),
        displayed: document.querySelector('#leverFreeFeedback').innerText
      };
    });
    await p.focus('#leverFreePivot');
    lever.pivotAdjustments = [await leverState()];
    for (let i = 0; i < 2; i++) {
      await p.keyboard.press('ArrowRight');
      lever.pivotAdjustments.push(await leverState());
    }
    for (const [selector, value] of Object.entries({
      '#leverFreeForceLeft': 15, '#leverFreeForceRight': 10,
      '#leverFreeArmLeft': 0.7, '#leverFreeArmRight': 1
    })) {
      await p.fill(selector, String(value));
    }
    lever.nearBalance = await leverState();
    await press('.tabs button[data-mode="quiz"]');
    lever.negativeTabIndices = await p.locator('.quiz-opt').evaluateAll(ns => ns.filter(n => n.tabIndex < 0).length);
    for (let i = 0; i < 4; i++) {
      await p.locator('.quiz').nth(i).locator('.quiz-opt[data-correct="true"]').click();
    }
    lever.deniedFeedback = await p.locator('.quiz-fb').allTextContents();
    const physicsProgress = () => p.evaluate(() => ({
      done: typeof PageProgress !== 'undefined' && PageProgress.isDone('simple-machines'),
      saved: !!JSON.parse(localStorage.getItem('kv-physics-middle-progress') || '{}')['simple-machines']
    }));
    lever.denied = await physicsProgress();
    await p.reload();
    lever.afterReload = await physicsProgress();
    return report;
  } finally {
    await context.close();
  }
}

(async () => {
  let browser;
  try {
    await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
    const baseURL = 'http://127.0.0.1:' + server.address().port;
    browser = await chromium.launch({ executablePath: process.env.KV_CHROMIUM_PATH || undefined });
    const results = [];
    for (const width of [1280, 320]) results.push(await observe(browser, baseURL, width));
    console.log(JSON.stringify({ chromium: browser.version(), results }, null, 2));
  } finally {
    server.close();
    if (browser) await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
