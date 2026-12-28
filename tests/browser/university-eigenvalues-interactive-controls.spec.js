const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/math/uni/eigenvalues.html');
});

test('four learning modes expose linked tabs with keyboard navigation', async ({ page }) => {
  const tablist = page.getByRole('tablist', { name: '特征值学习主题' });
  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(4);

  for (const [index, id] of ['geo', 'calc', 'diag', 'quiz'].entries()) {
    const tab = tabs.nth(index);
    const panel = page.locator(`#tab-${id}`);
    await expect(tab).toHaveAttribute('id', `eigen-tab-${id}`);
    await expect(tab).toHaveAttribute('aria-controls', `tab-${id}`);
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute('aria-labelledby', `eigen-tab-${id}`);
  }
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('#tab-geo')).toBeVisible();
  await expect(page.locator('#tab-calc')).toBeHidden();

  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#tab-calc')).toBeVisible();
  await expect(page.locator('#tab-geo')).toBeHidden();
  await tabs.nth(1).press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(page.locator('#tab-quiz')).toBeVisible();
  await tabs.nth(3).press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
  await tabs.nth(3).press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(2).press('Space');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#tab-diag')).toBeVisible();
});

test('quiz answers are keyboard operable and feedback stays until next is requested', async ({ page }) => {
  const quizTab = page.getByRole('tab', { name: /互动练习/ });
  await quizTab.click();

  const options = page.locator('.q-opt');
  await expect(options).toHaveCount(4);
  const wrongIndex = await page.evaluate(() => (quizData[quizIdx].ans + 1) % quizData[quizIdx].opts.length);
  const wrongAnswer = options.nth(wrongIndex);
  await wrongAnswer.focus();
  await wrongAnswer.press('Space');

  await expect(wrongAnswer).toBeDisabled();
  await expect(options).toHaveCount(4);
  await expect(page.locator('.q-opt:disabled')).toHaveCount(4);
  await expect(wrongAnswer).toHaveClass(/wrong/);
  await expect(page.locator('.q-opt.correct')).toHaveCount(1);
  await expect(page.locator('#quizFeedback')).toContainText('回答不正确');
  await expect(page.locator('#qExplain')).toBeVisible();
  await expect(page.getByRole('button', { name: /^下一题/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^下一题/ })).toBeFocused();
  await page.waitForTimeout(2100);
  await expect(page.locator('#quizCounter')).toContainText('第 1 / 6 题');
  await expect(page.locator('#qExplain')).toBeVisible();

  await page.getByRole('button', { name: /^下一题/ }).press('Enter');
  await expect(page.locator('#quizCounter')).toContainText('第 2 / 6 题');
  await expect(page.getByRole('button', { name: /^A\./ })).toBeFocused();
  await expect(page.getByRole('button', { name: /^下一题/ })).toHaveCount(0);
});

test('six correct answers retain the completion rule and replay resets the round', async ({ page }) => {
  await page.evaluate(() => localStorage.clear());
  await page.getByRole('tab', { name: /互动练习/ }).click();

  for (let questionIndex = 0; questionIndex < 6; questionIndex += 1) {
    const correctIndex = await page.evaluate(() => quizData[quizIdx].ans);
    await page.locator('.q-opt').nth(correctIndex).click();
    await expect(page.locator('#quizFeedback')).toContainText('回答正确');
    await page.getByRole('button', { name: /^下一题/ }).click();
  }

  await expect(page.locator('#quizScore')).toBeVisible();
  await expect(page.locator('#scoreNum')).toHaveText('6/6');
  await expect(page.getByRole('button', { name: '再来一次' })).toBeFocused();
  expect(await page.evaluate(() => PageProgress.isDone('eigenvalues'))).toBe(true);
  await page.getByRole('button', { name: '再来一次' }).click();
  await expect(page.locator('#quizCounter')).toContainText('第 1 / 6 题');
  await expect(page.locator('#quizScore')).toBeHidden();
  await expect(page.locator('#quizFeedback')).toBeHidden();
  await expect(page.locator('.q-opt').first()).toBeFocused();
  await expect(page.locator('#quizScoreLine')).toContainText('已答对 0/6');
  expect(await page.evaluate(() => PageProgress.isDone('eigenvalues'))).toBe(true);
});

test('320px and 390px keep tab and quiz controls usable without page overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 760 });
    const tabHeights = await page.locator('[role="tab"]').evaluateAll(tabs => tabs.map(tab => tab.getBoundingClientRect().height));
    expect(tabHeights).toHaveLength(4);
    expect(Math.min(...tabHeights)).toBeGreaterThanOrEqual(44);
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);

    await page.getByRole('tab', { name: /互动练习/ }).click();
    const answerHeights = await page.locator('.q-opt').evaluateAll(options => options.map(option => option.getBoundingClientRect().height));
    expect(answerHeights.length).toBeGreaterThan(1);
    expect(Math.min(...answerHeights)).toBeGreaterThanOrEqual(44);
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width);
    await page.getByRole('tab', { name: /几何意义/ }).click();
  }
});
