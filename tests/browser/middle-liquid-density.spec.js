const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  const path = 'physics/middle/mass-density.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path, process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('button', {name: /天平使用/}).click();
  await page.getByRole('link', {name: '继续测量液体的密度'}).click();
  await expect(page.getByRole('heading', {name: '测量液体的密度'})).toBeVisible();
});

test('同一容器依次称量，订正质量差、体积和密度', async ({page}) => {
  const click = name => page.getByRole('button', {name, exact: true}).click();
  await expect(page.locator('#liquidScale')).toHaveText('42.0 g');
  await expect(page.locator('#liquidCalculation')).toBeHidden();
  await click('记录空容器');
  await expect(page.locator('#liquidFeedback')).toContainText('重读');
  await page.getByLabel('空容器质量（g）').fill('42');
  await click('记录空容器');
  await click('向同一容器加入液体');
  await expect(page.locator('#liquidScale')).toHaveText('92.0 g');
  await expect(page.locator('#liquidMark')).toContainText('50 mL');
  await page.getByLabel('容器和液体总质量（g）').fill('92');
  await page.getByLabel('液体体积（mL）').fill('40');
  await click('记录总质量与体积');
  await expect(page.locator('#liquidFeedback')).toContainText('液面');
  await page.getByLabel('液体体积（mL）').fill('50');
  await click('记录总质量与体积');
  await page.getByLabel('液体质量（g）').fill('92');
  await click('核对液体实验');
  await expect(page.locator('#liquidFeedback')).toContainText('减去');
  await page.getByLabel('液体质量（g）').fill('50');
  await page.getByLabel('液体密度（g/cm³）').fill('0.92');
  await click('核对液体实验');
  await expect(page.locator('#liquidFeedback')).toContainText('除以');
  await page.getByLabel('液体密度（g/cm³）').fill('1.00');
  await page.getByLabel(/若把容器质量/).selectOption('low');
  await click('核对液体实验');
  await expect(page.locator('#liquidFeedback')).toContainText('偏大');
  await page.getByLabel(/若把容器质量/).selectOption('high');
  await click('核对液体实验');
  await expect(page.locator('#liquidHistory li')).toHaveText(['液体 A · 92.0 − 42.0 = 50.0 g；50 mL；密度 1.00 g/cm³。']);
});

test('换液体清除旧答案并保留记录，窄屏无横向溢出', async ({page}) => {
  await page.getByLabel('空容器质量（g）').fill('42');
  await page.getByRole('button', {name:'记录空容器'}).click();
  await page.getByRole('button', {name:'向同一容器加入液体'}).click();
  await page.getByLabel('容器和液体总质量（g）').fill('92');
  await page.getByLabel('液体体积（mL）').fill('50');
  await page.getByRole('button', {name:'记录总质量与体积'}).click();
  await page.getByLabel('液体质量（g）').fill('50');
  await page.getByLabel('液体密度（g/cm³）').fill('1');
  await page.getByLabel(/若把容器质量/).selectOption('high');
  await page.getByRole('button', {name:'核对液体实验'}).press('Enter');
  await page.getByRole('button', {name:'换一份液体'}).press('Enter');
  await expect(page.getByLabel('空容器质量（g）')).toBeFocused();
  await expect(page.getByLabel('空容器质量（g）')).toHaveValue('');
  await expect(page.locator('#liquidSample')).toContainText('液体 B');
  await expect(page.locator('#liquidHistory li')).toHaveCount(1);
  expect(await page.locator('#liquidDensityLab').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
