import {expect, test} from '@playwright/test';

test('科学沉浮任务从首页直达实验台，入口不记录学习进度', async ({page}) => {
  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('science');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('primary');
  await page.getByRole('searchbox', {name: '关键词'}).fill('沉浮实验');
  const task = page.locator('#site-results a[href="science/sink-float.html#sink-float-experiment"]');
  await expect(task).toBeVisible();
  await task.click();

  await expect(page).toHaveURL(/science\/sink-float\.html#sink-float-experiment$/);
  await expect(page.locator('#sink-float-experiment')).toBeVisible();
  await expect(page.locator('#float-explanations')).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => localStorage.getItem('kv-science-progress'))).toBeNull();
});

test('AI 回答核验任务从首页直达陈述选择，入口不代答或记录进度', async ({page}) => {
  await page.goto('/');
  await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('ai');
  await page.getByRole('combobox', {name: '学段', exact: true}).selectOption('middle');
  await page.getByRole('searchbox', {name: '关键词'}).fill('证据不足');
  const task = page.locator('#site-results a[href="ai/middle/output-verification.html#claim-verification"]');
  await expect(task).toBeVisible();
  await task.click();

  await expect(page).toHaveURL(/ai\/middle\/output-verification\.html#claim-verification$/);
  await expect(page.locator('#claim-verification')).toBeVisible();
  await expect(page.locator('input[type="radio"]:checked')).toHaveCount(0);
  await expect(page.locator('#verification-method')).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => localStorage.getItem('kv-ai-middle-progress'))).toBeNull();
});

test('科学原理与 AI 核验方法均可键盘展开和收起', async ({page}) => {
  for (const [path, detailsId, text] of [
    ['/science/sink-float.html', 'float-explanations', '浮力从哪里来'],
    ['/ai/middle/output-verification.html', 'verification-method', '拆分长回答'],
  ]) {
    await page.goto(path);
    const details = page.locator(`#${detailsId}`);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText(text);
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).not.toHaveAttribute('open', '');
  }
});

test('320px 下任务区域和折叠说明可操作且页面不横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  for (const [path, taskId, detailsId] of [
    ['/science/sink-float.html#sink-float-experiment', 'sink-float-experiment', 'float-explanations'],
    ['/ai/middle/output-verification.html#claim-verification', 'claim-verification', 'verification-method'],
  ]) {
    await page.goto(path);
    await expect(page.locator(`#${taskId}`)).toBeVisible();
    const details = page.locator(`#${detailsId}`);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  }
});
