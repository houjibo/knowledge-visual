const {test, expect} = require('@playwright/test');

const topic = '/math/high/function.html';

test('首屏先呈现函数对应挑战并显著减少初始文字', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
  await expect(page.locator('#correspondence-lab')).toBeVisible();
  await expect(page.locator('#function-concepts')).not.toHaveAttribute('open', '');
  expect(await page.locator('#correspondence-lab').evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(800);
  expect(await page.evaluate(() => document.body.innerText.length)).toBeLessThan(1200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.locator('[data-correspondence-preset="multiple"]').click();
  await page.locator('input[name="correspondence-prediction"][value="no"]').check();
  await page.locator('#correspondence-check').click();
  await expect(page.locator('#correspondence-feedback')).toContainText('x=-2 同时对应 2 和 4');
});

test('键盘展开完整概念和练习，首轮答案保持不变', async ({page}) => {
  await page.goto(topic);
  const disclosure = page.locator('#function-concepts');
  await expect(disclosure).not.toHaveAttribute('open', '');
  const prediction = page.locator('input[name="correspondence-prediction"][value="yes"]');
  await prediction.check();
  await page.locator('#correspondence-check').click();
  const initialFeedback = await page.locator('#correspondence-feedback').innerText();

  const summary = disclosure.locator('summary');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(disclosure).toHaveAttribute('open', '');
  await expect(page.locator('#real-domain-lab')).toBeVisible();
  await expect(page.getByText('设 A、B 是非空数集', {exact: false})).toBeVisible();
  await expect(page.locator('#correspondence-feedback')).toHaveText(initialFeedback);

  await page.keyboard.press('Space');
  await expect(disclosure).not.toHaveAttribute('open', '');
});

test('首页任务目录可直达函数对应挑战', async ({page}) => {
  await page.goto('/');
  const query = page.getByRole('searchbox', {name: '关键词'});
  await query.fill('函数对应挑战');
  const result = page.locator('#site-results a[href="math/high/function.html#correspondence-lab"]');
  await expect(result).toBeVisible();
  await expect(result.locator('span')).toContainText('学习任务');
  await result.click();
  await expect(page).toHaveURL(/math\/high\/function\.html#correspondence-lab$/);
  await expect(page.locator('#correspondence-lab')).toBeInViewport();
  await expect(page.locator('#correspondence-feedback')).toBeHidden();
  expect(await page.evaluate(() => PageProgress.isDone('function'))).toBe(false);
});
