const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/high/data-workbench.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/high/data-workbench.html';

async function openActivity(page) {
  await page.locator('#ai-resource-stage').evaluate(element => { element.open = true; });
}

async function predict(page, correct, fastest, control = 'audit') {
  await page.locator('#ai-resource-correct').selectOption(String(correct));
  await page.locator('#ai-resource-fastest').selectOption(fastest);
  await page.locator('#ai-resource-control').selectOption(control);
  await page.locator('#ai-resource-check').click();
}

test('reference labels change accuracy without changing the algorithm', async ({page}) => {
  await page.goto(topic);
  await openActivity(page);
  await expect(page.locator('#ai-resource-reference')).toContainText('12：正常');
  await expect(page.locator('#ai-resource-holdout')).toContainText('62：需复核');
  await expect(page.locator('#ai-resource-check')).toBeDisabled();
  await predict(page, 6, 'local');
  await expect(page.locator('#ai-resource-status')).toContainText('三项预测正确');
  await expect(page.locator('#ai-resource-cases li')).toHaveCount(6);
  await page.locator('#ai-resource-data').selectOption('noisy');
  await expect(page.locator('#ai-resource-result')).toBeHidden();
  await expect(page.locator('#ai-resource-check')).toBeDisabled();
  await predict(page, 6, 'local', 'local');
  await expect(page.locator('#ai-resource-status')).toContainText('留出记录、自主可控判断');
  await predict(page, 2, 'local');
  await expect(page.locator('#ai-resource-status')).toContainText('三项预测正确');
  await expect(page.locator('#ai-resource-cases')).toContainText('分值 38，实际正常，预测需复核，错误');
});

test('workload and constraints change the fastest eligible configuration', async ({page}) => {
  await page.goto(topic);
  await openActivity(page);
  await page.locator('#ai-resource-requests').selectOption('1000');
  await predict(page, 6, 'cloud');
  await expect(page.locator('#ai-resource-options')).toContainText('云端服务：0.700 秒');
  await page.locator('#ai-resource-data').selectOption('expanded');
  await predict(page, 6, 'cluster');
  await expect(page.locator('#ai-resource-options')).toContainText('共享计算集群：1.000 秒');
  await page.locator('#ai-resource-sensitivity').selectOption('restricted');
  await predict(page, 6, 'local');
  await expect(page.locator('#ai-resource-options')).toContainText('云端服务：1.200 秒，不符合约束');
  await expect(page.locator('#ai-resource-explanation')).toContainText('12 条参考样本共需 12000 次');
});

test('missing resource model prevents false feedback', async ({page}) => {
  await page.route('**/ai-resource-model.js', route => route.abort());
  await page.goto(topic);
  await openActivity(page);
  await expect(page.locator('#ai-resource-status')).toContainText('模型加载失败');
  await expect(page.locator('#ai-resource-check')).toBeDisabled();
  await expect(page.locator('#ai-resource-data')).toBeDisabled();
});

test('direct files support keyboard checks without overflowing', async ({page}) => {
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL), 'local file check');
  const {resolve} = require('node:path');
  const {pathToFileURL} = require('node:url');
  await page.setViewportSize({width: 320, height: 900});
  await page.goto(pathToFileURL(resolve(__dirname, '../../computer/high/data-workbench.html')).href);
  await openActivity(page);
  await page.locator('#ai-resource-correct').selectOption('6');
  await page.locator('#ai-resource-fastest').selectOption('local');
  await page.locator('#ai-resource-control').selectOption('audit');
  await page.locator('#ai-resource-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#ai-resource-status')).toContainText('三项预测正确');
  expect(await page.locator('.ai-resource-lab').evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
});
