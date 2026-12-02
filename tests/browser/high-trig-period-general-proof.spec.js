const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/trigfunc.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/trigfunc.html';

async function openProof(page, url = topic) {
  await page.goto(url);
  await page.getByRole('button', {name: '函数性质'}).click();
  await expect(page.locator('#proof-formula')).toContainText('T=2π/3');
}
async function judge(page, numerator, denominator, period, least, reason) {
  await page.locator('#proof-phase-n').fill(String(numerator));
  await page.locator('#proof-phase-d').fill(String(denominator));
  await page.locator('#proof-period').selectOption(period);
  await page.locator('#proof-least').selectOption(least);
  await page.locator('#proof-reason').selectOption(reason);
  await page.locator('#proof-check').click();
}

test('自选 sin(3x+π/4)：最简相位分数、任意 x 恒等式与最小正周期', async ({page}) => {
  await openProof(page);
  await page.locator('#proof-omega').selectOption('3');
  await page.locator('#proof-phase').selectOption('1');
  await page.locator('#proof-draft').fill('令 θ=3x+π/4，则增加 2π。');
  await judge(page, 2, 1, 'yes', 'yes', 'full-turn');
  await expect(page.locator('#proof-feedback')).toContainText('判断正确');
  await expect(page.locator('#proof-feedback')).toContainText('对任意实数 x');
  await expect(page.locator('#proof-feedback')).toContainText('最小正周期是 2π/3');
  await expect(page.locator('#proof-feedback')).toContainText('0<S<2π/3');
  await expect(page.locator('#proof-feedback')).toContainText('草稿只供自检');
  await expect(page.locator('#proof-phase-description')).toContainText('取余后为 0');
});

test('余弦倍数周期与非周期波峰反例，参数变化重置反馈', async ({page}) => {
  await openProof(page);
  await page.locator('#proof-family').selectOption('cos');
  await page.locator('#proof-amplitude').selectOption('2');
  await page.locator('#proof-omega').selectOption('2');
  await page.locator('#proof-shift-d').fill('1');
  await judge(page, 4, 1, 'yes', 'no', 'full-turn');
  await expect(page.locator('#proof-feedback')).toContainText('最小正周期是 π');
  await expect(page.locator('#proof-feedback')).toContainText('0<S<π');
  await page.locator('#proof-shift-n').fill('1');
  await page.locator('#proof-shift-d').fill('2');
  await expect(page.locator('#proof-feedback')).toBeHidden();
  await expect(page.locator('#proof-phase-n')).toHaveValue('');
  await judge(page, 1, 1, 'no', 'no', 'peak');
  await expect(page.locator('#proof-feedback')).toContainText('取 x=0');
  await expect(page.locator('#proof-feedback')).toContainText('f(x)=2');
  await expect(page.locator('#proof-phase-description')).toContainText('取余后为 π');
});

test('零振幅正切保留极点，零振幅正弦没有最小正周期', async ({page}) => {
  await openProof(page);
  await page.locator('#proof-family').selectOption('tan');
  await page.locator('#proof-amplitude').selectOption('0');
  await page.locator('#proof-omega').selectOption('2');
  await page.locator('#proof-shift-n').fill('1');
  await page.locator('#proof-shift-d').fill('4');
  await judge(page, 1, 2, 'no', 'no', 'pole');
  await expect(page.locator('#proof-feedback')).toContainText('取 x=0');
  await expect(page.locator('#proof-feedback')).toContainText('原式极点也不能被约去');
  await page.locator('#proof-shift-d').fill('2');
  await judge(page, 1, 1, 'yes', 'yes', 'tan-identity');
  await expect(page.locator('#proof-feedback')).toContainText('即使振幅为 0');
  await expect(page.locator('#proof-feedback')).toContainText('0<S<π/2');
  await page.locator('#proof-family').selectOption('sin');
  await page.locator('#proof-shift-d').fill('4');
  await judge(page, 1, 2, 'yes', 'none', 'zero');
  await expect(page.locator('#proof-feedback')).toContainText('T/2 也为正周期');
  await expect(page.locator('#proof-phase-description')).toContainText('相位没有回到原位');
});

test('320px 键盘核对、缺项与非法分数提示', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openProof(page);
  await page.locator('#proof-check').click();
  await expect(page.locator('#proof-feedback')).toContainText('请填写最简相位分数');
  await page.locator('#proof-phase-n').fill('1e2');
  await page.locator('#proof-phase-d').fill('3');
  await page.locator('#proof-period').selectOption('no');
  await page.locator('#proof-least').selectOption('no');
  await page.locator('#proof-reason').selectOption('peak');
  await page.locator('#proof-check').click();
  await expect(page.locator('#proof-feedback')).toContainText('整数分子');
  await page.locator('#proof-phase-n').fill('2');
  await page.locator('#proof-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#proof-feedback')).toContainText('判断正确');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('文件直开与发布子路径均加载一般周期模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/trigfunc.html')).href,
      new URL('math/high/trigfunc.html', release.base).href
    ]) {
      await openProof(page, url);
      await judge(page, 2, 3, 'no', 'no', 'peak');
      await expect(page.locator('#proof-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
