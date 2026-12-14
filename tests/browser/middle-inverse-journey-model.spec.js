const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const stage = 'math/middle/index.html';
function stageUrl() {
  return process.env.KV_PUBLISHED_BASE_URL ? new URL(stage, process.env.KV_PUBLISHED_BASE_URL).href : '/' + stage;
}
async function openJourney(page, entry = stageUrl()) {
  await page.goto(entry);
  await page.locator('a[href="inverse-function.html"]').first().press('Enter');
  const journeyTab = page.getByRole('button', {name: /行程建模/});
  await expect(journeyTab).toBeEnabled();
  await journeyTab.press('Enter');
}
async function answer(page, expression, domain, hours) {
  await page.getByLabel('时间表达式').fill(expression);
  await page.getByLabel('速度 v 的取值范围').selectOption(domain);
  await page.getByLabel('预测的新用时').fill(hours);
  await page.getByRole('button', {name: '检查行程模型'}).press('Enter');
}
test('从行程原始记录独立列式，检查现实范围并订正', async ({page}) => {
  await openJourney(page);
  const formula = page.getByLabel('时间表达式');
  const status = page.locator('#journey-feedback');
  await expect(formula).toHaveValue('');
  await expect(page.locator('#journey-comparison')).toBeHidden();
  await page.getByRole('button', {name: '检查行程模型'}).press('Enter');
  await expect(status).toContainText('写出');
  await answer(page, '2', 'positive', '2');
  await expect(status).toContainText('每个正速度');
  await answer(page, 't＝（３０×３）÷ｖ', 'nonzero', '2');
  await expect(status).toContainText('负速度');
  await expect(page.locator('#journey-comparison')).toBeHidden();
  await page.getByLabel('速度 v 的取值范围').selectOption('positive');
  await page.getByRole('button', {name: '检查行程模型'}).press('Enter');
  await expect(formula).toHaveValue('t＝（３０×３）÷ｖ');
  await expect(page.locator('#journey-comparison')).toContainText('30 × 3 = 90 千米');
  await expect(page.locator('#journey-comparison')).toContainText('45 × 2 = 90 千米');
  const widths = await page.locator('.journey-bar').evaluateAll(bars => bars.map(bar => bar.getBoundingClientRect().width));
  expect(widths[0] / widths[1]).toBeCloseTo(1.5, 1);
});
test('两条路线六个速度分别预测，用时更新后按新条件回代', async ({page}) => {
  await openJourney(page);
  for (const [key, distance, speeds] of [['coach', 90, [45, 60, 36]], ['boat', 24, [8, 16, 6]]]) {
    await page.getByLabel('选择路线').selectOption(key);
    for (const speed of speeds) {
      await page.getByLabel('新速度').selectOption(String(speed));
      await expect(page.getByLabel('预测的新用时')).toHaveValue('');
      await expect(page.locator('#journey-comparison')).toBeHidden();
      await answer(page, distance + '/v', 'positive', String(distance / speed));
      await expect(page.locator('#journey-comparison')).toContainText(speed + ' × ' + distance / speed + ' = ' + distance + ' 千米');
    }
  }
  await page.getByLabel('选择路线').selectOption('coach');
  await expect(page.getByLabel('时间表达式')).toHaveValue('90/v');
  await expect(page.getByLabel('新速度')).toHaveValue('36');
  await expect(page.getByLabel('预测的新用时')).toHaveValue('2.5');
  await page.getByLabel('新速度').selectOption('60');
  await expect(page.getByLabel('时间表达式')).toHaveValue('90/v');
  await expect(page.getByLabel('速度 v 的取值范围')).toHaveValue('positive');
  await expect(page.getByLabel('预测的新用时')).toHaveValue('');
  await answer(page, '90/v', 'positive', '3/2');
  await expect(page.locator('#journey-comparison')).toContainText('60 × 1.5 = 90 千米');
});
test('窄屏键盘订正用时并返回原图像和练习', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await openJourney(page);
  await answer(page, '90/v', 'positive', '3');
  await expect(page.locator('#journey-feedback')).toContainText('预测');
  await expect(page.locator('#journey-comparison')).toBeHidden();
  await page.getByLabel('预测的新用时').fill('2.0');
  await page.getByLabel('预测的新用时').press('Enter');
  await expect(page.locator('#journey-comparison')).toBeVisible();
  await page.locator('[data-tab=graph]').press('Enter');
  await expect(page.getByRole('slider')).toHaveValue('6');
  await page.locator('[data-tab=practice]').press('Enter');
  await expect(page.locator('#questionLabel')).toContainText('第 1 题');
  await page.locator('[data-tab=journey]').press('Enter');
  await expect(page.getByLabel('预测的新用时')).toHaveValue('2.0');
  await expect(page.locator('#journey-comparison')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
test('行程情境由直接文件和发布子路径进入', async ({page}) => {
  const server = await startReleaseServer();
  try {
    for (const entry of [pathToFileURL(join(__dirname, '../..', stage)).href, new URL(stage, server.base).href]) {
      await openJourney(page, entry);
      await page.getByLabel('选择路线').selectOption('boat');
      await answer(page, '12×2/v', 'positive', '3');
      await expect(page.locator('#journey-comparison')).toContainText('8 × 3 = 24 千米');
    }
    const target = new URL('math/middle/inverse-function.html', server.base).href;
    let release, requested;
    const held = new Promise(resolve => { release = resolve; });
    const arrived = new Promise(resolve => { requested = resolve; });
    const delayed = async route => { requested(); await held; await route.continue(); };
    await page.route('**/assets/inverse-journey-model.js', delayed);
    const navigating = page.goto(target, {waitUntil: 'domcontentloaded'});
    await arrived;
    try {
      await expect(page.locator('[data-tab=journey]')).toBeDisabled();
      await expect(page.locator('#inverse-ready')).toContainText('正在准备');
    } finally { release(); }
    await navigating;
    await expect(page.locator('[data-tab=journey]')).toBeEnabled();
    await page.locator('[data-tab=journey]').press('Enter');
    await answer(page, '90/v', 'positive', '2');
    await expect(page.locator('#journey-comparison')).toContainText('45 × 2 = 90 千米');
    await page.unroute('**/assets/inverse-journey-model.js', delayed);
    await page.route('**/assets/inverse-journey-model.js', route => route.abort());
    await page.goto(target);
    await expect(page.locator('[data-tab=journey]')).toBeDisabled();
    await expect(page.locator('#inverse-ready')).toContainText('尚未载入');
    await page.locator('[data-tab=practice]').press('Enter');
    await expect(page.locator('#questionLabel')).toContainText('第 1 题');
  } finally { await server.close(); }
});
