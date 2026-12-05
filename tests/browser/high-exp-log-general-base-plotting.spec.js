const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/exponential-log.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/exponential-log.html';

async function openLab(page, url = topic) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.getByRole('button', {name: '函数图像'}).click();
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await expect(page.locator('#self-plot-window')).toContainText('当前线性坐标窗口');
  expect(errors).toEqual([]);
}

async function chooseCustom(page, family, base) {
  await page.locator('#self-plot-family').selectOption(family);
  await page.locator('#self-plot-base').selectOption('custom');
  await page.locator('#self-plot-custom-base').fill(String(base));
  await expect(page.locator('#self-plot-base-feedback')).toBeHidden();
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
}

async function addPoint(page, x, y) {
  await page.locator('#self-plot-x').fill(String(x));
  await page.locator('#self-plot-y').fill(String(y));
  await page.locator('#self-plot-add').click();
  await expect(page.locator('#self-plot-point-feedback')).toHaveClass(/correct/);
}

async function samplePoints(page, family, base) {
  return page.evaluate(({family, base}) => {
    const model = window.KVExpLogPlotModel;
    const config = model.setup(family, base);
    const xs = family === 'exp' ? [-config.viewport.xMax / 2, 0, config.viewport.xMax / 2] : [0.5, 1, 2];
    return xs.map(x => [String(x), model.format(model.expectedY(family, base, x))]);
  }, {family, base: String(base)});
}

test('新增长和衰减底数独立描点、预测趋势并清除旧图', async ({page}) => {
  await openLab(page);
  for (const [family, base, direction, special] of [
    ['exp', '3', 'increasing', 'exp-zero'], ['exp', '0.8', 'decreasing', 'exp-zero'],
    ['log', '3', 'increasing', 'log-one'], ['log', '0.8', 'decreasing', 'log-one']
  ]) {
    await chooseCustom(page, family, base);
    await expect(page.locator('#self-plot-window')).toContainText('可从 x=');
    for (const [x, y] of await samplePoints(page, family, base)) await addPoint(page, x, y);
    await expect(page.locator('#self-plot-points circle')).toHaveCount(3);
    await expect(page.locator('#self-plot-list li')).toHaveCount(3);
    await page.locator('#self-plot-direction').selectOption(direction);
    await page.locator('#self-plot-special').selectOption(special);
    await page.locator('#self-plot-trend-check').click();
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('判断正确');
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('不证明');
  }
  await expect(page.locator('#expBaseStatus')).toContainText('a=2.0');
  await expect(page.locator('#logBaseStatus')).toContainText('a=2.0');
});

test('非法底数、对数定义域和切换重置不污染采样图', async ({page}) => {
  await openLab(page);
  await chooseCustom(page, 'exp', '3');
  await addPoint(page, 0, 1);
  for (const [base, message] of [['1', '不能等于 1'], ['0', '必须大于 0'], ['-2', '必须大于 0'], ['', '请填写底数']]) {
    await page.locator('#self-plot-custom-base').fill(base);
    await expect(page.locator('#self-plot-base-feedback')).toContainText(message);
    await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
    await expect(page.locator('#self-plot-grid-lines line')).toHaveCount(0);
    await page.locator('#self-plot-add').click();
    await expect(page.locator('#self-plot-point-feedback')).toHaveClass(/invalid/);
  }
  await page.locator('#self-plot-custom-base').fill('0.8');
  await page.locator('#self-plot-family').selectOption('log');
  await page.locator('#self-plot-x').fill('0');
  await page.locator('#self-plot-y').fill('0');
  await page.locator('#self-plot-add').click();
  await expect(page.locator('#self-plot-point-feedback')).toContainText('x>0');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await page.locator('#self-plot-base').selectOption('two');
  await expect(page.locator('#self-plot-custom-wrap')).toBeHidden();
  await expect(page.locator('#self-plot-window')).toContainText('0.25≤x≤4');
});

test('接近 1 与极端合法底数的线性轴、文字和点均在窗口内', async ({page}) => {
  await openLab(page);
  for (const base of [String(1 + Number.EPSILON), String(Number.MIN_VALUE), String(Number.MAX_VALUE)]) {
    for (const family of ['exp', 'log']) {
      await chooseCustom(page, family, base);
      const axes = await page.locator('#self-plot-grid-lines text').allTextContents();
      expect(axes).toContain('0');
      const points = await samplePoints(page, family, base);
      for (const [x, y] of points) await addPoint(page, x, y);
      await expect(page.locator('#self-plot-points circle')).toHaveCount(3);
      await expect(page.locator('#self-plot-svg-desc')).toContainText('线性轴');
      expect(await page.locator('#self-plot-points circle').evaluateAll(circles => circles.every(circle => {
        const x = Number(circle.getAttribute('cx')), y = Number(circle.getAttribute('cy'));
        return x >= 85 && x <= 430 && y >= 20 && y <= 260;
      }))).toBe(true);
      for (const [x] of points) await expect(page.locator('#self-plot-list')).toContainText(Number(Number(x).toPrecision(8)).toString());
    }
  }
});

test('320px 键盘自填底数与局部滚动', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await chooseCustom(page, 'exp', '3');
  await page.locator('#self-plot-x').fill('0');
  await page.locator('#self-plot-y').fill('1');
  await page.locator('#self-plot-add').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const box = document.querySelector('#exp-log-self-plot').getBoundingClientRect();
    return [...document.querySelectorAll('#exp-log-self-plot input, #exp-log-self-plot select, #exp-log-self-plot button')]
      .filter(element => element.getClientRects().length)
      .every(element => { const rect = element.getBoundingClientRect(); return rect.left >= box.left - 1 && rect.right <= box.right + 1; });
  })).toBe(true);
  const wrap = page.locator('.self-plot-svg-wrap');
  await wrap.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => wrap.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
});

test('文件直开与发布子路径均支持自填底数', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openLab(page, url);
      await chooseCustom(page, 'exp', '3');
      await addPoint(page, 0, 1);
      await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
    }
  } finally { await release.close(); }
});
