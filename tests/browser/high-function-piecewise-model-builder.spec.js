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

const taxi = {kind: 'continuous', start: '0', startClosed: 'no', end: '8', endClosed: 'yes',
  boundary: '3', boundaryBranch: 'first', firstSlope: '0', firstIntercept: '10',
  secondSlope: '2', secondIntercept: '4'};
const print = {kind: 'discrete', start: '1', startClosed: 'yes', end: '15', endClosed: 'yes',
  boundary: '10', boundaryBranch: 'first', firstSlope: '2', firstIntercept: '0',
  secondSlope: '1', secondIntercept: '10'};

async function fillModel(page, answer) {
  for (const [field, value] of Object.entries(answer)) {
    const input = page.locator(`[data-builder-field="${field}"]`);
    if (['kind', 'startClosed', 'endClosed', 'boundaryBranch'].includes(field)) await input.selectOption(value);
    else await input.fill(value);
  }
}

test('连续车费：自主填写、指出错误并画出正确端点', async ({page}) => {
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#builder-check').click();
  await expect(page.locator('#builder-feedback')).toContainText('请填写');
  await fillModel(page, {...taxi, secondIntercept: '10'});
  await page.locator('#builder-check').click();
  await expect(page.locator('#builder-feedback')).toContainText('后段常数项');
  await expect(page.locator('#builder-feedback')).toContainText('2d+4');
  await expect(page.locator('#builder-results')).toBeVisible();
  await page.locator('[data-builder-field="secondIntercept"]').fill('4');
  await expect(page.locator('#builder-results')).toBeHidden();
  await page.locator('#builder-check').click();
  await expect(page.locator('#builder-feedback')).toContainText('模型正确');
  await expect(page.locator('#builder-table')).toContainText('10.2');
  await expect(page.locator('#builder-graph-description')).toContainText('(0,10) 空心');
  const endpoints = await page.locator('#builder-canvas').evaluate(canvas => {
    const ctx = canvas.getContext('2d');
    const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
    return [pixel(50, 123), pixel(170, 123), pixel(370, 35)];
  });
  expect(endpoints).toEqual([[15, 12, 41], [56, 189, 248], [56, 189, 248]]);
});

test('整数页数：320px 键盘操作、离散点及情境重置', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  await openFunctionConceptDetails(page);
  await page.locator('#builder-scenario').selectOption('print');
  await fillModel(page, print);
  await page.locator('#builder-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#builder-feedback')).toContainText('模型正确');
  await expect(page.locator('#builder-table')).toContainText('20');
  await expect(page.locator('#builder-table')).toContainText('21');
  await expect(page.locator('#builder-graph-description')).toContainText('不能在整数页之间连线');
  const between = await page.locator('#builder-canvas').evaluate(canvas => {
    const ctx = canvas.getContext('2d');
    return Array.from(ctx.getImageData(274, 72, 1, 1).data);
  });
  expect(between[3]).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#builder-scenario').selectOption('taxi');
  await expect(page.locator('#builder-feedback')).toBeHidden();
  await expect(page.locator('#builder-results')).toBeHidden();
  await expect(page.locator('[data-builder-field="firstSlope"]')).toHaveValue('');
});

test('文件直开与发布子路径都能载入自主建模', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await page.goto(url);
      await openFunctionConceptDetails(page);
      await fillModel(page, taxi);
      await page.locator('#builder-check').click();
      await expect(page.locator('#builder-feedback')).toContainText('模型正确');
    }
  } finally { await release.close(); }
});
