const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'computer/primary/encoding-rules.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(url);
  await expect(page.locator('#data-check-interaction')).toBeVisible();
});

async function answer(page, digit, valid) {
  await page.locator('#data-check-digit').fill(digit);
  await page.locator('input[name="validity"][value="' + valid + '"]').check();
  await page.getByRole('button', {name: '检查这轮'}).press('Enter');
}

test('三轮分别识别替换、交换漏检和校验位错误', async ({page}, info) => {
  await expect(page.locator('#data-check-packet')).toHaveText('2977');
  await page.getByRole('button', {name: '检查这轮'}).press('Enter');
  await expect(page.locator('#data-check-feedback')).toContainText('请填写');
  await answer(page, '7', 'valid');
  await expect(page.locator('#data-check-feedback')).toContainText('再把收到的前三位相加');
  await expect(page.locator('#data-check-digit')).toHaveValue('7');
  await answer(page, '2', 'invalid');
  await expect(page.locator('#data-check-feedback')).toContainText('原记录 2477');
  await expect(page.locator('#data-check-digit')).toBeDisabled();
  await page.getByRole('button', {name: '下一轮'}).press('Enter');
  await expect(page.locator('#data-check-packet')).toHaveText('0631');
  await answer(page, '1', 'valid');
  await expect(page.locator('#data-check-feedback')).toContainText('交换后总和不变');
  await page.getByRole('button', {name: '下一轮'}).press('Enter');
  await expect(page.locator('#data-check-packet')).toHaveText('5088');
  await answer(page, '7', 'invalid');
  await expect(page.locator('#data-check-feedback')).toContainText('校验位从 7 变成 8');
  await page.getByRole('button', {name: '解释校验的局限'}).press('Enter');
  await page.getByLabel('数据一定与原记录完全相同。').check();
  await page.getByRole('button', {name: '检查解释'}).press('Enter');
  await expect(page.locator('#data-check-conclusion-feedback')).toContainText('想一想第二轮');
  await page.getByLabel('数据符合这条规则，仍可能发生未被发现的变化。').check();
  await page.getByRole('button', {name: '检查解释'}).press('Enter');
  await expect(page.locator('#data-check-conclusion-feedback')).toContainText('通过只表示符合');
  if (process.env.KV_CAPTURE_DATA_CHECK === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('section[aria-labelledby="data-check-title"]').screenshot({
      path: path.join(process.cwd(), 'docs/assessments/evidence/data-check-' + width + '.png')
    });
  }
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-primary-progress'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  await page.getByLabel('数据一定与原记录完全相同。').check();
  await expect(page.locator('#data-check-conclusion-feedback')).toBeEmpty();
  await page.getByRole('button', {name: '重做校验练习'}).press('Enter');
  await expect(page.locator('#data-check-packet')).toHaveText('2977');
  await expect(page.locator('#data-check-digit')).toHaveValue('');
  await expect(page.locator('#data-check-conclusion')).toBeHidden();
});

test('校验模型加载失败时保留原图书编码练习', async ({page}) => {
  await page.route('**/data-check-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#data-check-status')).toContainText('未加载');
  await expect(page.locator('#data-check-interaction')).toBeHidden();
  await expect(page.getByRole('button', {name: '检查编码'})).toBeEnabled();
});
