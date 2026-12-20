const {test, expect} = require('@playwright/test');
const path = require('node:path');
const lesson = 'chemistry/middle/05-formula.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const base = process.env.KV_PUBLISHED_BASE_URL;
  await page.goto(base ? new URL(lesson, base.replace(/\/?$/, '/')).href : '/' + lesson);
  await page.evaluate(() => localStorage.removeItem('kv-chemistry-middle-progress'));
  await page.reload();
  await page.getByRole('button', {name: '标签含量比较'}).press('Enter');
});

async function fillAnswers(page) {
  await page.getByLabel('标签中的含钙成分').selectOption('CaCO3');
  await page.getByLabel('A 的碳酸钙质量分数（%）').fill('60');
  await page.getByLabel('B 的碳酸钙质量分数（%）').fill('55');
  await page.getByLabel('A 每片钙质量（g）').fill('0.36');
  await page.getByLabel('B 每片钙质量（g）').fill('0.44');
  await page.getByLabel('等质量食品中碳酸钙更多的是').selectOption('A');
  await page.getByLabel('每片钙质量更大的是').selectOption('B');
}

test('读取标签并按两种基准计算和订正', async ({page}, info) => {
  const submit = page.getByRole('button', {name: '核对标签计算'});
  await submit.press('Enter');
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(7);
  await fillAnswers(page);
  await page.getByLabel('每片钙质量更大的是').selectOption('A');
  await submit.press('Enter');
  await expect(page.locator('#labelFeedback')).toContainText('比较每片钙质量');
  await page.getByLabel('每片钙质量更大的是').selectOption('B');
  await expect(page.locator('#labelFeedback')).toBeEmpty();
  await submit.press('Enter');
  await expect(page.locator('#labelFeedback')).toContainText('全部正确');
  expect(await page.evaluate(() => PageProgress.isDone('05-formula'))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  if (process.env.KV_CAPTURE_MIDDLE_CHEM_LABELS === '1') {
    await page.addStyleTag({content: '*, *::before, *::after { transition: none !important; animation: none !important; }'});
    const width = info.project.name === 'mobile' ? 320 : 1280;
    await page.screenshot({path: path.join(process.cwd(), `docs/assessments/evidence/middle-chemistry-labels-${width}.png`), fullPage: true});
  }
});

test('重置清除答案和反馈并保留原有模式', async ({page}) => {
  await fillAnswers(page);
  await page.getByRole('button', {name: '核对标签计算'}).click();
  await page.getByRole('button', {name: '重新填写'}).click();
  await expect(page.locator('#labelFeedback')).toBeEmpty();
  await expect(page.getByLabel('A 的碳酸钙质量分数（%）')).toHaveValue('');
  await page.getByRole('button', {name: '质量计算'}).click();
  await expect(page.locator('#massTitle')).toBeVisible();
  await page.getByRole('button', {name: '标签含量比较'}).click();
  await expect(page.getByLabel('标签中的含钙成分')).toHaveValue('');
});
