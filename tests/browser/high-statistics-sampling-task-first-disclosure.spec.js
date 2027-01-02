const {test, expect} = require('@playwright/test');

const topic = '/math/high/statistics.html';

test('抽样首态提供短观察任务，三个方法提示默认收起', async ({page}) => {
  await page.goto(topic);
  await expect(page.getByRole('heading', {name: '🎯 小挑战：三种抽样有何不同？'})).toBeVisible();
  await expect(page.locator('#panel0 > .card').first()).toContainText('观察入选编号与分层配额');
  await expect(page.locator('#panel0 .method-note')).toHaveCount(3);
  await expect(page.locator('#panel0 .method-note[open]')).toHaveCount(0);
  for (const name of ['🎲 随机抽样', '⏱️ 系统抽样', '📊 分层抽样']) {
    await expect(page.getByRole('button', {name, exact: true})).toBeEnabled();
  }
  await expect(page.locator('#stratAllocation')).toContainText('3 / 3 / 2');
});

test('320px键盘按需查看方法，不改已完成的抽样结果', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.clock.install();
  await page.goto(topic);
  await page.getByRole('button', {name: '📊 分层抽样', exact: true}).click();
  await page.clock.fastForward(2400);
  await expect(page.locator('#stratGrid .selected')).toHaveCount(8);
  const selected = await page.locator('#stratGrid .selected').allTextContents();
  const status = await page.locator('#stratStatus').textContent();

  const note = page.locator('#panel0 .method-note').nth(2);
  const summary = note.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(note).toHaveAttribute('open', '');
  await expect(note).toContainText('最大余数法');
  await page.keyboard.press('Space');
  await expect(note).not.toHaveAttribute('open', '');
  expect(await page.locator('#stratGrid .selected').allTextContents()).toEqual(selected);
  await expect(page.locator('#stratStatus')).toHaveText(status);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
