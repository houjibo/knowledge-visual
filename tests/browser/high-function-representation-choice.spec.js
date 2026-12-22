const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/function.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/function.html';

async function openFunctionConceptDetails(page) {
  const disclosure = page.locator('#function-concepts');
  if (await disclosure.count()) await disclosure.locator('summary').click();
}


async function answer(page, method, reason, value) {
  await page.locator('#representation-method').selectOption(method);
  await page.locator('#representation-reason').selectOption(reason);
  await page.locator('#representation-value').fill(value);
  await page.locator('#representation-check').click();
}

test('测量记录：缺项、错误选择、只画实测点且不虚构解析式', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#representation-check').click();
  await expect(page.locator('#representation-feedback')).toContainText('请选择表示方法');
  await expect(page.locator('#representation-results')).toBeHidden();
  await answer(page, 'formula', 'calculate', '13');
  await expect(page.locator('#representation-feedback')).toContainText('表示方法、选择依据、数值判断');
  await expect(page.locator('#representation-graph [data-representation-line]')).toHaveCount(0);
  await expect(page.locator('#representation-graph [data-representation-point]')).toHaveCount(5);
  await expect(page.locator('#representation-formula')).toContainText('不能唯一确定');
  await expect(page.locator('#representation-table')).toContainText('13.6');
  await page.locator('#representation-value').fill('1e9');
  await expect(page.locator('#representation-results')).toBeHidden();
  await page.locator('#representation-check').click();
  await expect(page.locator('#representation-feedback')).toContainText('普通十进制数字');
  await answer(page, 'table', 'record', '13.6');
  await expect(page.locator('#representation-feedback')).toContainText('判断正确');
});

test('连续注水：图象折点和表式同源，切换清空旧判断', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#representation-case').selectOption('tank');
  await answer(page, 'graph', 'trend', '2');
  await expect(page.locator('#representation-feedback')).toContainText('判断正确');
  await expect(page.locator('#representation-graph [data-representation-line]')).toHaveCount(1);
  await expect(page.locator('#representation-graph [data-representation-point="2"]')).toHaveCount(1);
  await expect(page.locator('#representation-table')).toContainText('6');
  await expect(page.locator('#representation-formula')).toContainText('V(t)=t+2');
  await page.locator('#representation-case').selectOption('rental');
  await expect(page.locator('#representation-feedback')).toBeHidden();
  await expect(page.locator('#representation-results')).toBeHidden();
  await expect(page.locator('#representation-method')).toHaveValue('');
  await expect(page.locator('#representation-value')).toHaveValue('');
});

test('表外计费：精确解析式与 320px 键盘核对', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#representation-case').selectOption('rental');
  await page.locator('#representation-method').selectOption('formula');
  await page.locator('#representation-reason').selectOption('calculate');
  await page.locator('#representation-value').fill('9.5');
  await page.locator('#representation-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#representation-feedback')).toContainText('判断正确');
  await expect(page.locator('#representation-formula')).toContainText('C(2.5)=2+3×2.5=9.5');
  await expect(page.locator('#representation-table')).not.toContainText('2.5');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('文件直开和发布子路径可加载表示选择模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await page.goto(url);
      await openFunctionConceptDetails(page);
      await answer(page, 'table', 'record', '13.6');
      await expect(page.locator('#representation-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
