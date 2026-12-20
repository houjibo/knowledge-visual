const {test, expect} = require('@playwright/test');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/topics/ordinal-numbers/index.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/topics/ordinal-numbers/index.html';

async function answer(page, total, position) {
  await page.locator('#ordinal-order-total').fill(String(total));
  await page.locator('#ordinal-order-position').fill(String(position));
  await page.locator('#ordinal-order-check').click();
}

test('total and ordinal are checked separately in both directions', async ({page}) => {
  await page.goto(topic);
  await expect(page.locator('#ordinal-order-items li')).toHaveCount(5);
  await answer(page, 5, 4);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('从左边开始数梨的位置');
  await answer(page, 5, 2);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('完全正确');
  await page.locator('#ordinal-order-direction').selectOption('right');
  await expect(page.locator('#ordinal-order-total')).toHaveValue('');
  await expect(page.locator('#ordinal-order-check')).toBeDisabled();
  await answer(page, 5, 4);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('从右边数梨在第 4 个');
});

test('adding and removing items updates total and position', async ({page}) => {
  await page.goto(topic);
  await page.locator('#ordinal-order-row').selectOption('front');
  await expect(page.locator('#ordinal-order-items li')).toHaveCount(6);
  await answer(page, 5, 3);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('再数一数全部水果');
  await answer(page, 6, 3);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('完全正确');
  await page.locator('#ordinal-order-row').selectOption('removed');
  await page.locator('#ordinal-order-direction').selectOption('right');
  await answer(page, 4, 3);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('完全正确');
});

test('missing model prevents false answers', async ({page}) => {
  await page.route('**/ordinal-order-model.js', route => route.abort());
  await page.goto(topic);
  await expect(page.locator('#ordinal-order-feedback')).toContainText('模型加载失败');
  await expect(page.locator('#ordinal-order-check')).toBeDisabled();
});

test('keyboard and direct files support the queue exercise', async ({page}) => {
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL), 'local file check');
  const {resolve} = require('node:path');
  const {pathToFileURL} = require('node:url');
  await page.setViewportSize({width: 320, height: 900});
  await page.goto(pathToFileURL(resolve(__dirname, '../../math/topics/ordinal-numbers/index.html')).href);
  await page.locator('#ordinal-order-total').fill('5');
  await page.locator('#ordinal-order-position').fill('2');
  await page.locator('#ordinal-order-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#ordinal-order-feedback')).toContainText('完全正确');
  expect(await page.locator('.ordinal-order-lab').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});
