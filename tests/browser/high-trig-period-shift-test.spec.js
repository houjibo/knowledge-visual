const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/trigfunc.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/trigfunc.html';

async function openLab(page, url = topic) {
  await page.goto(url);
  await page.getByRole('button', {name: '函数性质'}).click();
  await expect(page.locator('#period-graph path')).toHaveCount(2);
}
async function judge(page, period, least) {
  await page.locator('#period-guess').selectOption(period);
  await page.locator('#period-least').selectOption(least);
  await page.locator('#period-check').click();
}

test('正弦平移反例、周期与最小正周期分离', async ({page}) => {
  await openLab(page);
  await page.locator('#period-shift').selectOption('1');
  await judge(page, 'yes', 'yes');
  await expect(page.locator('#period-feedback')).toContainText('请再核对');
  await expect(page.locator('#period-feedback')).toContainText('x=π/4');
  await page.locator('#period-shift').selectOption('2');
  await expect(page.locator('#period-feedback')).toBeHidden();
  await expect(page.locator('#period-guess')).toHaveValue('');
  await judge(page, 'yes', 'yes');
  await expect(page.locator('#period-feedback')).toContainText('判断正确');
  await page.locator('#period-shift').selectOption('4');
  await judge(page, 'yes', 'no');
  await expect(page.locator('#period-feedback')).toContainText('是周期，但不是最小正周期');
});

test('正切定义域反例、倍角周期和非周期对照', async ({page}) => {
  await openLab(page);
  await page.locator('#period-function').selectOption('tan');
  await judge(page, 'no', 'no');
  await expect(page.locator('#period-feedback')).toContainText('未定义');
  await page.locator('#period-shift').selectOption('1');
  await judge(page, 'yes', 'yes');
  await expect(page.locator('#period-feedback')).toContainText('最小正周期为 π');
  await page.locator('#period-function').selectOption('sin2');
  await page.locator('#period-shift').selectOption('0.5');
  await judge(page, 'no', 'no');
  await expect(page.locator('#period-feedback')).toContainText('x=π/4');
  await page.locator('#period-function').selectOption('linear');
  await judge(page, 'no', 'no');
  await expect(page.locator('#period-feedback')).toContainText('没有正周期');
});

test('余弦与参数化正切周期标签准确，窄屏键盘可核对', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#period-function').selectOption('cos');
  await page.locator('#period-shift').selectOption('2');
  await page.locator('#period-guess').selectOption('yes');
  await page.locator('#period-least').selectOption('yes');
  await page.locator('#period-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#period-feedback')).toContainText('判断正确');
  await page.getByRole('button', {name: '图像变换'}).click();
  await page.locator('[data-func="tan"]').click();
  await expect(page.locator('#wavePeriod')).toContainText('π/1.0 ≈ 3.14');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('静态文件直开与发布子路径加载平移模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由前述情境覆盖');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/trigfunc.html')).href,
      new URL('math/high/trigfunc.html', release.base).href
    ]) {
      await openLab(page, url);
      await page.locator('#period-shift').selectOption('2');
      await judge(page, 'yes', 'yes');
      await expect(page.locator('#period-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
