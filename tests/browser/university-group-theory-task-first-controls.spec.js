const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/math/uni/group-theory.html');
});

test('four learning modes expose linked tabs with wraparound keyboard navigation', async ({ page }) => {
  const tablist = page.getByRole('tablist', { name: '群论学习主题' });
  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(4);

  for (const [index, id] of ['sym', 'cayley', 'cyclic', 'quiz'].entries()) {
    await expect(tabs.nth(index)).toHaveAttribute('id', `group-theory-tab-${id}`);
    await expect(tabs.nth(index)).toHaveAttribute('aria-controls', `sec-${id}`);
    await expect(page.locator(`#sec-${id}`)).toHaveAttribute('role', 'tabpanel');
    await expect(page.locator(`#sec-${id}`)).toHaveAttribute('aria-labelledby', `group-theory-tab-${id}`);
  }
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(page.locator('#sec-sym')).toBeVisible();
  await expect(page.locator('#sec-cayley')).toBeHidden();

  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.locator('#sec-cayley')).toBeVisible();
  await tabs.nth(1).press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(page.locator('#sec-quiz')).toBeVisible();
  await tabs.nth(3).press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
  await tabs.nth(3).press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('Space');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
});

test('three experiment panels start with short tasks and retain expandable theory', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const initial = await page.evaluate(() => ({
    chars: [...document.body.innerText.replace(/\s/g, '')].length,
    height: document.documentElement.scrollHeight,
  }));
  expect(initial.chars).toBeLessThan(352);
  expect(initial.height).toBeLessThan(1426);

  for (const [id, expectedTheory] of [
    ['sym', '正 3 边形的所有对称变换'],
    ['cayley', '凯莱图'],
    ['cyclic', '循环群子群定理'],
  ]) {
    const tab = page.getByRole('tab', { name: id === 'sym' ? /对称与群/ : id === 'cayley' ? /凯莱图/ : /循环群与子群/ });
    await tab.click();
    const panel = page.locator(`#sec-${id}`);
    await expect(panel.locator('.task-prompt')).toBeVisible();
    const details = panel.locator('details.concept-details');
    await expect(details).toHaveCount(1);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText(expectedTheory);
  }
});

test('random quiz answers are keyboard controls with preserved scoring and restart boundaries', async ({ page }) => {
  await page.evaluate(() => localStorage.clear());
  await page.getByRole('tab', { name: /互动练习/ }).click();
  await expect(page.locator('.quiz-box')).toHaveCount(5);

  async function answerRound(correctCount) {
    const bank = await page.evaluate(() => currentQuiz.map(item => ({ answer: item.ans, optionCount: item.opts.length })));
    expect(bank).toHaveLength(5);
    let correctSoFar = 0;
    for (let index = 0; index < bank.length; index += 1) {
      const shouldBeCorrect = index < correctCount;
      const answerIndex = shouldBeCorrect ? bank[index].answer : (bank[index].answer + 1) % bank[index].optionCount;
      const group = page.getByRole('group', { name: `第 ${index + 1} 题的选项` });
      const answer = group.getByRole('button').nth(answerIndex);
      await answer.focus();
      await answer.press('Space');
      if (shouldBeCorrect) correctSoFar += 1;
      await expect(group.getByRole('button')).toHaveCount(bank[index].optionCount);
      await expect(group.locator('button:disabled')).toHaveCount(bank[index].optionCount);
      await expect(page.locator(`#qfb-${index}`)).toContainText(shouldBeCorrect ? '正确' : '错误');
      await expect(page.locator('#quizScore')).toHaveText(`${correctSoFar} / ${index + 1}`);
    }
  }

  await answerRound(2);
  expect(await page.evaluate(() => PageProgress.isDone('group-theory'))).toBe(false);
  await page.getByRole('button', { name: /换一批题/ }).click();
  await expect(page.locator('#quizScore')).toHaveText('0 / 0');
  await expect(page.locator('.quiz-box')).toHaveCount(5);
  await expect(page.locator('.quiz-opt:disabled')).toHaveCount(0);

  await answerRound(3);
  expect(await page.evaluate(() => PageProgress.isDone('group-theory'))).toBe(true);
  await page.getByRole('button', { name: /换一批题/ }).click();
  await expect(page.locator('#quizScore')).toHaveText('0 / 0');
  expect(await page.evaluate(() => PageProgress.isDone('group-theory'))).toBe(true);
});

test('320px and 390px keep tabs and quiz options at least 44px high without root overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 760 });
    const tabHeights = await page.locator('[role="tab"]').evaluateAll(tabs => tabs.map(tab => tab.getBoundingClientRect().height));
    expect(tabHeights).toHaveLength(4);
    expect(Math.min(...tabHeights)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    await page.getByRole('tab', { name: /互动练习/ }).click();
    const optionHeights = await page.locator('.quiz-opt').evaluateAll(options => options.map(option => option.getBoundingClientRect().height));
    expect(optionHeights).toHaveLength(20);
    expect(Math.min(...optionHeights)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});
