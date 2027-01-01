const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');

const publishedBase = process.env.KV_PUBLISHED_BASE_URL;
const topic = publishedBase
  ? new URL('ai/high/train-test-generalization.html', publishedBase.replace(/\/?$/, '/')).href
  : '/ai/high/train-test-generalization.html';

test('首态保留图表和训练操作，逐项样本与解释默认收起', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(topic);

  await expect(page.locator('#threshold')).toHaveValue('8');
  await expect(page.locator('#training-accuracy')).toHaveText('100%');
  await expect(page.locator('#reveal-test')).toBeVisible();
  await expect(page.locator('#test-accuracy')).toHaveText('尚未查看');
  await expect(page.locator('#sample-review')).not.toHaveAttribute('open', '');
  await expect(page.locator('#interpretation-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#test-results')).toBeHidden();
  await expect(page.locator('#test-hidden')).toContainText('真实类别先保持隐藏');
  expect(await page.locator('#sample-review-summary').evaluate(element => element.getBoundingClientRect().height))
    .toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('手动展开训练明细仍隐藏测试标签和测试准确率', async ({page}) => {
  await page.goto(topic);
  await page.locator('#sample-review-summary').click();

  await expect(page.locator('#training-results li')).toHaveCount(8);
  await expect(page.locator('#test-hidden')).toBeVisible();
  await expect(page.locator('#test-results')).toBeHidden();
  await expect(page.locator('#test-accuracy')).toHaveText('尚未查看');
  await expect(page.locator('#test-count')).toHaveText('共 4 个样本');
});

test('查看测试集时自动展开逐项结果并保留调参警示', async ({page}) => {
  await page.goto(topic);
  await page.locator('#reveal-test').click();

  await expect(page.locator('#sample-review')).toHaveAttribute('open', '');
  await expect(page.locator('#sample-review-summary')).toContainText('测试 4 个');
  await expect(page.locator('#training-results li')).toHaveCount(8);
  await expect(page.locator('#test-results li')).toHaveCount(4);
  await expect(page.locator('#test-accuracy')).toHaveText('50%');
  await expect(page.locator('#test-count')).toHaveText('正确 2 / 4');

  await page.locator('#threshold').focus();
  await page.locator('#threshold').press('ArrowLeft');
  await expect(page.locator('#test-warning')).toBeVisible();
  await expect(page.locator('#experiment-feedback')).toContainText('已使用这组测试样本调整规则');
});

test('两个详情均可由键盘摘要开合，说明展开不揭示测试标签', async ({page}) => {
  await page.goto(topic);
  const sampleSummary = page.locator('#sample-review-summary');
  const explanationSummary = page.locator('#interpretation-details summary');

  await sampleSummary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#sample-review')).toHaveAttribute('open', '');
  await page.keyboard.press('Space');
  await expect(page.locator('#sample-review')).not.toHaveAttribute('open', '');

  await explanationSummary.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#interpretation-details')).toHaveAttribute('open', '');
  await expect(page.locator('#interpretation-details')).toContainText('12 个虚构样本');
  await expect(page.locator('#test-results')).toBeHidden();
  await expect(page.locator('#test-accuracy')).toHaveText('尚未查看');
});

test('本地文件打开仍可展开说明和明确揭示测试样本', async ({page}) => {
  const fileUrl = pathToFileURL(resolve(__dirname, '../../ai/high/train-test-generalization.html')).href;
  await page.goto(fileUrl);
  await page.locator('#interpretation-details summary').click();
  await expect(page.locator('#interpretation-details')).toHaveAttribute('open', '');
  await page.locator('#reveal-test').click();
  await expect(page.locator('#test-results li')).toHaveCount(4);
  await expect(page.locator('#sample-review')).toHaveAttribute('open', '');
});
