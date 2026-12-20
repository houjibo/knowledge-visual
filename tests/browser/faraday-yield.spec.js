const {test, expect} = require('@playwright/test');
const topic = 'chemistry/uni/applied-electrochem.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;

async function submit(page, charge, mass) {
  await page.locator('#faraday-charge').fill(String(charge));
  await page.locator('#faraday-mass').fill(String(mass));
  await page.locator('#faraday-check').click();
}

test('charge and ideal copper mass are checked independently', async ({page}) => {
  await page.goto(url);
  await expect(page.locator('#faraday-check')).toBeDisabled();
  await submit(page, 3600, 1.19);
  await expect(page.locator('#faraday-feedback')).toContainText('计算正确');
  await expect(page.locator('#faraday-detail')).toContainText('0.0373 mol');
  await submit(page, 60, 1.19);
  await expect(page.locator('#faraday-feedback')).toContainText('电量');
});

test('efficiency and time change the predicted deposit', async ({page}) => {
  await page.goto(url);
  await page.locator('#faraday-efficiency').selectOption('0.8');
  await submit(page, 3600, 1.19);
  await expect(page.locator('#faraday-feedback')).toContainText('沉积质量');
  await submit(page, 3600, 0.95);
  await expect(page.locator('#faraday-feedback')).toContainText('计算正确');
  await page.locator('#faraday-minutes').selectOption('30');
  await expect(page.locator('#faraday-detail')).toBeHidden();
  await expect(page.locator('#faraday-check')).toBeDisabled();
  await submit(page, 1800, 0.47);
  await expect(page.locator('#faraday-feedback')).toContainText('计算正确');
});

test('missing model leaves the original application accessible', async ({page}) => {
  await page.route('**/faraday-yield-model.js', route => route.abort());
  await page.goto(url);
  await expect(page.locator('#faraday-feedback')).toContainText('模型加载失败');
  await expect(page.locator('#faraday-check')).toBeDisabled();
  await expect(page.locator('[data-mode="electrolysis"]').first()).toBeVisible();
});

test('keyboard and file access preserve the calculation', async ({page}) => {
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL), 'local file check');
  const {resolve} = require('node:path');
  const {pathToFileURL} = require('node:url');
  await page.setViewportSize({width: 320, height: 900});
  await page.goto(pathToFileURL(resolve(__dirname, '../../' + topic)).href);
  await page.locator('#faraday-charge').fill('3600');
  await page.locator('#faraday-mass').fill('1.19');
  await page.locator('#faraday-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#faraday-feedback')).toContainText('计算正确');
  expect(await page.locator('.faraday-yield-lab').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
});
