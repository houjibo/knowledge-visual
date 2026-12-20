const {test, expect} = require('@playwright/test');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/middle/rational-numbers.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/middle/rational-numbers.html';

async function answer(page, rewrite, law, result) {
  await page.locator('#laws-rewrite').selectOption(String(rewrite));
  await page.locator('#laws-law').selectOption(law);
  await page.locator('#laws-result').fill(String(result));
  await page.locator('#laws-check').click();
}

test('addition and multiplication preserve value after regrouping', async ({page}) => {
  await page.goto(topic);
  await answer(page, 1, '减法结合律', -28);
  await expect(page.locator('#laws-feedback')).toContainText('改写改变了原式的值');
  await answer(page, 0, '加法交换律和结合律', 28);
  await expect(page.locator('#laws-feedback')).toContainText('完全正确');
  await page.locator('#laws-case').selectOption('multiplication');
  await expect(page.locator('#laws-check')).toBeDisabled();
  await answer(page, 2, '乘法交换律和结合律', '−700');
  await expect(page.locator('#laws-feedback')).toContainText('完全正确');
});

test('distribution and subtraction counterexample are explained', async ({page}) => {
  await page.goto(topic);
  await page.locator('#laws-case').selectOption('distribution');
  await answer(page, 1, '乘法分配律', 190);
  await expect(page.locator('#laws-feedback')).toContainText('完全正确');
  await page.locator('#laws-case').selectOption('fraction');
  await answer(page, 2, '乘法分配律', -5);
  await expect(page.locator('#laws-feedback')).toContainText('提出共同因数');
  await page.locator('#rational-laws summary').click();
  await expect(page.locator('#rational-laws details')).toContainText('减法没有结合律');
  expect(await page.locator('#rational-laws').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});

test('missing model keeps the exercise unavailable', async ({page}) => {
  await page.route('**/rational-laws-model.js', route => route.abort());
  await page.goto(topic);
  await expect(page.locator('#laws-feedback')).toContainText('模型加载失败');
  await expect(page.locator('#laws-check')).toBeDisabled();
});

test('keyboard and direct files support the exercise', async ({page}) => {
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL), 'local file check');
  const {resolve} = require('node:path');
  const {pathToFileURL} = require('node:url');
  await page.setViewportSize({width: 320, height: 900});
  await page.goto(pathToFileURL(resolve(__dirname, '../../math/middle/rational-numbers.html')).href);
  await page.locator('#laws-rewrite').selectOption('0');
  await page.locator('#laws-law').selectOption('加法交换律和结合律');
  await page.locator('#laws-result').fill('28');
  await page.locator('#laws-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#laws-feedback')).toContainText('完全正确');
  expect(await page.locator('#rational-laws').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});
