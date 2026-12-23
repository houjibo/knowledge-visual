const {test, expect} = require('@playwright/test');

const url = '/math/uni/derivative.html';

test('formula derivation presents one step and keeps keyboard focus during exploration', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="derive"]').click();

  const choices = page.getByRole('group', {name: '导数公式选择'});
  const sine = choices.getByRole('button', {name: "(sin x)'", exact: true});
  await sine.focus();
  await page.keyboard.press('Enter');
  await expect(sine).toBeFocused();
  await expect(sine).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#deriveFormula')).toContainText("(sin x)' = cos x");

  await expect(page.locator('#deriveStepPosition')).toHaveText('步骤 1 / 6');
  await expect(page.locator('#deriveCurrentStep')).toBeVisible();
  await expect(page.locator('#deriveAllSteps')).not.toHaveAttribute('open', '');
  await expect(page.locator('#deriveFormulaReference')).not.toHaveAttribute('open', '');

  const next = page.getByRole('button', {name: /下一步/});
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(next).toBeFocused();
  await expect(page.locator('#deriveStepPosition')).toHaveText('步骤 2 / 6');
  const previous = page.getByRole('button', {name: /上一步/});
  await previous.focus();
  await page.keyboard.press('Enter');
  await expect(previous).toBeFocused();
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#deriveStepPosition')).toHaveText('步骤 1 / 6');
  await expect(page.locator('#deriveAllSteps .step')).toHaveCount(6);
  await page.locator('#deriveFormulaReference summary').click();
  await expect(page.locator('#deriveFormulaReference')).toHaveAttribute('open', '');
  await expect(page.locator('#deriveFormulaReference')).toContainText('cos x');
  await page.locator('#deriveAllSteps summary').click();
  await expect(page.locator('#deriveAllSteps')).toHaveAttribute('open', '');
});

test('quiz answers are keyboard operable, retained per question, and counted once', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="quiz"]').click();

  const correctAnswer = page.getByRole('button', {name: 'B. 1 + ln(x)', exact: true});
  await correctAnswer.focus();
  await page.keyboard.press('Space');
  await expect(correctAnswer).toBeFocused();
  await expect(correctAnswer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('status')).toContainText('正确');
  await expect(page.locator('#quizScore')).toContainText('已答 1 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 1');

  const nextQuestion = page.getByRole('button', {name: '下一题 ▶'});
  await nextQuestion.focus();
  await page.keyboard.press('Enter');
  await expect(nextQuestion).toBeFocused();
  const previousQuestion = page.getByRole('button', {name: '◀ 上一题'});
  await previousQuestion.focus();
  await page.keyboard.press('Enter');
  await expect(previousQuestion).toBeFocused();
  await expect(previousQuestion).toHaveAttribute('aria-disabled', 'true');
  await expect(correctAnswer).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quizScore')).toContainText('已答 1 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 1');

  await page.locator('.tab[data-mode="definition"]').click();
  await page.locator('.tab[data-mode="quiz"]').click();
  await expect(correctAnswer).toHaveAttribute('aria-pressed', 'true');

  const lockedAlternative = page.getByRole('button', {name: 'A. ln(x)', exact: true});
  await lockedAlternative.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quizScore')).toContainText('已答 1 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 1');

  const reset = page.getByRole('button', {name: '🔄 重置'});
  await reset.focus();
  await page.keyboard.press('Enter');
  await expect(reset).toBeFocused();
  await expect(page.locator('#quizScore')).toContainText('已答 0 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 0');
});

test('quiz completion still requires five correct answers to five distinct questions', async ({page}) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto(url);
  await page.locator('.tab[data-mode="quiz"]').click();

  const correctOptions = [1, 1, 1, 3, 1];
  for (let index = 0; index < 4; index++) {
    await page.locator('.quiz-opt').nth(correctOptions[index]).click();
    if (index < 3) await page.getByRole('button', {name: '下一题 ▶'}).click();
  }
  await expect(page.locator('#quizScore')).toContainText('已答 4 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 4');
  await expect(page.locator('#quizScore')).not.toContainText('已记录完成');

  await page.getByRole('button', {name: '下一题 ▶'}).click();
  await page.locator('.quiz-opt').nth(correctOptions[4]).click();
  await expect(page.locator('#quizScore')).toContainText('已答 5 / 8');
  await expect(page.locator('#quizScore')).toContainText('答对 5');
  await expect(page.locator('#quizScore')).toContainText('已记录完成');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-math-progress-v2'))['uni:derivative']))
    .toBeTruthy();
});

test('derivation and quiz controls fit 320px without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);

  for (const mode of ['derive', 'quiz']) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
    const controls = page.locator('#panel button, #panel summary');
    expect(await controls.count()).toBeGreaterThan(0);
    for (let index = 0; index < await controls.count(); index++) {
      const control = controls.nth(index);
      await expect(control).toBeVisible();
      const bounds = await control.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return {left: rect.left, right: rect.right, width: rect.width};
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(320);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  }
});
