const {test, expect} = require('@playwright/test');
const path = require('node:path');
const topic = 'computer/primary/safe-sharing.html';
const url = process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic, process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href : '/' + topic;

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
  await expect(page.locator('#safety-sharing')).toBeVisible();
});

test('学校记录仅保留必要字段并处理误公开', async ({page}) => {
  const form = page.locator('#safety-sharing');
  await form.locator('[value="group"]').check();
  await form.locator('[value="count"]').check();
  await form.locator('[value="phone"]').check();
  await form.locator('[value="public"]').check();
  await form.locator('[value="ignore"]').check();
  await form.getByRole('button', {name:'检查保护方案'}).press('Enter');
  await expect(page.locator('#safety-sharing-feedback')).toContainText('检查三处');
  await form.locator('[value="phone"]').uncheck();
  await form.locator('[value="teacher"]').check();
  await form.locator('[value="restrict-and-tell"]').check();
  await form.getByRole('button', {name:'检查保护方案'}).press('Enter');
  await expect(page.locator('#safety-sharing-feedback')).toContainText('限制访问并告知老师');
  await form.locator('[value="public"]').check();
  await expect(page.locator('#safety-sharing-feedback')).toBeEmpty();
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-primary-progress'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test('平台可控证据不能保证整体安全', async ({page}, info) => {
  const sharing = page.locator('#safety-sharing');
  for (const value of ['group','count','teacher','restrict-and-tell']) await sharing.locator('[value="' + value + '"]').check();
  await sharing.getByRole('button', {name:'检查保护方案'}).press('Enter');
  await expect(page.locator('#safety-sharing-feedback')).toContainText('限制访问并告知老师');
  const form = page.locator('#safety-platform');
  await form.locator('[name="evidence"]').selectOption('brand');
  await form.locator('[name="conclusion"]').selectOption('absolute');
  await form.getByRole('button', {name:'检查平台判断'}).press('Enter');
  await expect(page.locator('#safety-platform-feedback')).toContainText('无法证明平台安全');
  await form.locator('[name="evidence"]').selectOption('permissions-export-restore');
  await form.locator('[name="conclusion"]').selectOption('limited-control');
  await form.getByRole('button', {name:'检查平台判断'}).press('Enter');
  await expect(page.locator('#safety-platform-feedback')).toContainText('持续检查安全');
  if (process.env.KV_CAPTURE_DATA_SAFETY === '1') {
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.locator('#data-safety-extension').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/data-safety-'+width+'.png')});
  }
});

test('安全模型加载失败时保留观察卡练习', async ({page}) => {
  await page.route('**/data-safety-model.js', route => route.abort());
  await page.reload();
  await expect(page.locator('#safety-status')).toContainText('未加载');
  await expect(page.locator('#safety-sharing')).toBeHidden();
  await expect(page.getByRole('button',{name:'问问小禾'})).toBeEnabled();
});
