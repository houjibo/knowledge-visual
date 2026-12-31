const {test, expect} = require('@playwright/test');

const topic = '/ai/middle/data-minimization.html';

test('privacy cleanup starts with one compact mission and a native progress meter', async ({page}) => {
  await page.goto(topic);

  await expect(page.getByRole('heading', {name: '信息侦探任务'})).toBeVisible();
  await expect(page.locator('#cleanup-count')).toHaveText('0 / 5');
  await expect(page.locator('#cleanup-progress')).toHaveAttribute('max', '5');
  await expect(page.locator('#cleanup-progress')).toHaveAttribute('value', '0');
  await expect(page.locator('#reasoning-details summary')).toBeVisible();
  await expect(page.locator('#reasoning-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#method-steps')).toBeHidden();
  await expect(page.locator('#extra-fields input[type="checkbox"]')).toHaveCount(5);
});

test('removing unnecessary fields advances the mission without changing or saving recommendations', async ({page}) => {
  await page.goto(topic);
  await page.locator('#age-band').selectOption('14-16');
  await page.locator('#interest').selectOption('plants');
  const recommendation = await page.locator('#recommendation-output').textContent();
  const fields = page.locator('#extra-fields input[type="checkbox"]');

  await fields.nth(0).uncheck();
  await expect(page.locator('#cleanup-count')).toHaveText('1 / 5');
  await expect(page.locator('#cleanup-progress')).toHaveAttribute('value', '1');
  await expect(page.locator('#recommendation-output')).toHaveText(recommendation);
  expect(await page.evaluate(() => localStorage.getItem('kv-ai-middle-progress'))).toBeNull();

  await fields.nth(1).uncheck();
  await fields.nth(2).uncheck();
  await fields.nth(3).uncheck();
  await fields.nth(4).uncheck();
  await expect(page.locator('#cleanup-count')).toHaveText('5 / 5');
  await expect(page.locator('#completion-status')).toContainText('已移除全部 5 项额外字段');
  await expect(page.locator('#recommendation-output')).toHaveText(recommendation);
  await expect(page.locator('#progress-status')).toContainText('已在本机记录此主题');

  await page.reload();
  await expect(page.locator('#cleanup-count')).toHaveText('0 / 5');
  await expect(page.locator('#field-name')).toBeChecked();
  await expect(page.locator('#age-band')).toHaveValue('11-13');
  await expect(page.locator('#interest')).toHaveValue('space');
  await expect(page.locator('#recommendation-output')).toHaveText('11–13 岁 · 图文探索读物《太阳系观察手册》');
});

test('the reasoning disclosure and mission controls work by keyboard without 320px overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(topic);
  const summary = page.locator('#reasoning-details summary');

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#method-steps')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#method-steps')).toBeHidden();

  await page.locator('#field-name').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#cleanup-count')).toHaveText('1 / 5');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
