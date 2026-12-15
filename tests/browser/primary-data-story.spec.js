const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'computer/primary/encoding-rules.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(url);
  await expect(page.locator('#story-count-form')).toBeVisible();
});

async function counts(page, values) {
  for (const [index, value] of values.entries()) await page.locator('#story-count-' + index).fill(String(value));
}

test('整理逐次记录后生成零起点图表并用数据支持观点', async ({page}, info) => {
  await expect(page.locator('#story-records li')).toHaveCount(15);
  await expect(page.locator('#story-result')).toBeHidden();
  await counts(page, [2, 4, 4, 3, 1]);
  await page.getByRole('button', {name:'核对整理结果'}).press('Enter');
  await expect(page.locator('#story-count-feedback')).toContainText('漏数或重复');
  await expect(page.locator('#story-result')).toBeHidden();
  await page.getByLabel('周三', {exact:true}).fill('5');
  await page.getByRole('button', {name:'核对整理结果'}).press('Enter');
  await expect(page.locator('#story-result')).toBeVisible();
  await expect(page.locator('#story-bars .story-bar-row')).toHaveCount(5);
  await expect(page.locator('#story-bars .story-bar-row').nth(2)).toContainText('5 本');
  await expect(page.locator('#story-bars .story-axis span').first()).toHaveText('0');
  await page.locator('#story-difference').fill('4');
  await page.locator('#story-claim').selectOption('cause');
  await page.getByRole('button', {name:'检查我的观点'}).press('Enter');
  await expect(page.locator('#story-claim-feedback')).toContainText('不能据此判断天气');
  await page.locator('#story-claim').selectOption('observed-only');
  await expect(page.locator('#story-claim-feedback')).toBeEmpty();
  await page.getByRole('button', {name:'检查我的观点'}).press('Enter');
  await expect(page.locator('#story-claim-feedback')).toContainText('相差 4 本');
  if (process.env.KV_CAPTURE_DATA_STORY === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('.story-panel').screenshot({path:path.join(process.cwd(), 'docs/assessments/evidence/data-story-' + width + '.png')});
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-primary-progress'))).toBeNull();
  await page.getByLabel('周一', {exact:true}).fill('1');
  await expect(page.locator('#story-result')).toBeHidden();
  await expect(page.locator('#story-claim-feedback')).toBeEmpty();
});

test('数据模型加载失败时保留原编码练习', async ({page}) => {
  await page.route('**/data-story-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#story-status')).toContainText('未加载');
  await expect(page.locator('#story-count-form')).toBeHidden();
  await expect(page.getByRole('button', {name:'检查编码'})).toBeEnabled();
});
