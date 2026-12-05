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
  await expect(page.locator('#self-plot-count')).toHaveText('尚未描点');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await expect(page.locator('#self-plot-points polyline')).toHaveCount(0);
  expect(errors).toEqual([]);
}

async function addPoint(page, x, y) {
  await page.locator('#self-plot-x').fill(String(x));
  await page.locator('#self-plot-y').fill(String(y));
  await page.locator('#self-plot-add').click();
}

test('四种函数底数组合由自选三点构图并核对趋势', async ({page}) => {
  await openLab(page);
  const cases = [
    ['exp', 'two', [[-1, 0.5], [0, 1], [1, 2]], 'increasing', 'exp-zero'],
    ['exp', 'half', [[-1, 2], [0, 1], [1, 0.5]], 'decreasing', 'exp-zero'],
    ['log', 'two', [[0.5, -1], [1, 0], [2, 1]], 'increasing', 'log-one'],
    ['log', 'half', [[0.5, 1], [1, 0], [2, -1]], 'decreasing', 'log-one']
  ];
  for (const [family, base, points, direction, special] of cases) {
    await page.locator('#self-plot-family').selectOption(family);
    await page.locator('#self-plot-base').selectOption(base);
    await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
    await page.locator('#self-plot-trend-check').click();
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('至少三个已核点');
    for (const [x, y] of points) {
      await addPoint(page, x, y);
      await expect(page.locator('#self-plot-point-feedback')).toContainText('已加入采样图');
    }
    await expect(page.locator('#self-plot-points circle')).toHaveCount(3);
    await expect(page.locator('#self-plot-points polyline')).toHaveCount(1);
    await expect(page.locator('#self-plot-list li')).toHaveCount(3);
    await expect(page.locator('#self-plot-count')).toHaveText('已核 3 个点');
    await page.locator('#self-plot-direction').selectOption(direction === 'increasing' ? 'decreasing' : 'increasing');
    await page.locator('#self-plot-special').selectOption(special);
    await page.locator('#self-plot-trend-check').click();
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('请核对单调方向');
    await page.locator('#self-plot-direction').selectOption(direction);
    await page.locator('#self-plot-trend-check').click();
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('判断正确');
    await expect(page.locator('#self-plot-trend-feedback')).toContainText('折线仅连接有限采样点');
    await expect(page.locator('#self-plot-trend-feedback')).toContainText(family === 'exp' ? 'a⁰=1' : 'logₐ1=0');
  }
});

test('对数定义域、窗口、数值误差与近点拒绝不污染图', async ({page}) => {
  await openLab(page);
  await page.locator('#self-plot-family').selectOption('log');
  await addPoint(page, 0, 0);
  await expect(page.locator('#self-plot-point-feedback')).toContainText('x>0');
  await addPoint(page, 0.2, -2);
  await expect(page.locator('#self-plot-point-feedback')).toContainText('1/4≤x≤4');
  await addPoint(page, 0.5, 0);
  await expect(page.locator('#self-plot-point-feedback')).toContainText('计算值约为 -1');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await addPoint(page, 0.5, -1);
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
  await addPoint(page, 0.75, -0.415);
  await expect(page.locator('#self-plot-point-feedback')).toContainText('相距不足 0.5');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
  await page.locator('#self-plot-x').fill('');
  await page.locator('#self-plot-add').click();
  await expect(page.locator('#self-plot-point-feedback')).toContainText('请填写横坐标');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
});

test('自由小数输入只画已核坐标，切换底数与重置清除旧图', async ({page}) => {
  await openLab(page);
  await addPoint(page, -0.5, Math.pow(2, -0.5).toFixed(3));
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
  await expect(page.locator('#self-plot-list')).toContainText('(-0.5, 0.707)');
  await page.locator('#self-plot-base').selectOption('half');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await expect(page.locator('#self-plot-list li')).toHaveCount(0);
  await expect(page.locator('#self-plot-point-feedback')).toBeHidden();
  await addPoint(page, 0, 1);
  await page.locator('#self-plot-reset').click();
  await expect(page.locator('#self-plot-points circle')).toHaveCount(0);
  await expect(page.locator('#self-plot-direction')).toHaveValue('');
  await expect(page.locator('#expBaseStatus')).toContainText('a=2.0');
  await expect(page.locator('#logBaseStatus')).toContainText('a=2.0');
});

test('320px 键盘提交和采样图文字说明', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#self-plot-x').fill('0');
  await page.locator('#self-plot-y').fill('1');
  await page.locator('#self-plot-add').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
  await expect(page.locator('#self-plot-svg-desc')).toContainText('已核 1 个采样点');
  await expect(page.locator('#self-plot-list')).toContainText('(0, 1)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const svgWrap = page.locator('.self-plot-svg-wrap');
  expect(await svgWrap.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  await svgWrap.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => svgWrap.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => {
    const box = document.querySelector('#exp-log-self-plot').getBoundingClientRect();
    return [...document.querySelectorAll('#exp-log-self-plot input, #exp-log-self-plot select, #exp-log-self-plot button')]
      .filter(element => element.getClientRects().length)
      .every(element => {
        const rect = element.getBoundingClientRect();
        return rect.left >= box.left - 1 && rect.right <= box.right + 1;
      });
  })).toBe(true);
});

test('文件直开与发布子路径能描点', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openLab(page, url);
      await addPoint(page, 0, 1);
      await expect(page.locator('#self-plot-points circle')).toHaveCount(1);
    }
  } finally { await release.close(); }
});
