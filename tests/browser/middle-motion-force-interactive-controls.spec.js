const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/middle/motion-force.html');
});

test('learning tabs expose selected state and support arrow, Home, and End navigation', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('惯性');
  await tabs.nth(1).press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(3).press('Home');
  await expect(tabs.nth(0)).toBeFocused();
});

test('experiment modes are native buttons and expose the active scene', async ({ page }) => {
  await page.getByRole('tab', { name: /惯性现象/ }).click();
  const car = page.getByRole('button', { name: '急刹车' });
  const tablecloth = page.getByRole('button', { name: '抽桌布' });
  await expect(car).toHaveAttribute('aria-pressed', 'true');
  await tablecloth.click();
  await expect(tablecloth).toHaveAttribute('aria-pressed', 'true');
  await expect(car).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#canvas')).toHaveAttribute('aria-label', /抽桌布/);
});

test('sliders have associated labels, spoken values, and keep focus after keyboard input', async ({ page }) => {
  const roughness = page.getByLabel('表面粗糙度');
  await expect(roughness).toHaveAttribute('aria-valuetext', /中等/);
  await roughness.focus();
  await roughness.press('ArrowRight');
  await expect(roughness).toBeFocused();
  await expect(roughness).toHaveAttribute('aria-valuetext', /51.*中等/);

  await page.getByRole('tab', { name: /惯性现象/ }).click();
  const mass = page.locator('#mass');
  await mass.focus();
  await mass.press('ArrowRight');
  await expect(mass).toBeFocused();
  await expect(mass).toHaveAttribute('aria-valuetext', /6 kg/);

  await page.getByRole('tab', { name: /二力平衡/ }).click();
  const leftForce = page.getByLabel('左侧力');
  await leftForce.focus();
  await leftForce.press('ArrowRight');
  await expect(leftForce).toBeFocused();
  await expect(leftForce).toHaveAttribute('aria-valuetext', /51 N/);
});

test('roughness endpoints match the visible surface and never render an undefined label', async ({ page }) => {
  const roughness = page.getByLabel('表面粗糙度');
  await roughness.evaluate((input) => {
    input.value = '100';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#roughnessVal')).toHaveText('很粗糙');
  await expect(page.locator('#canvas')).toHaveAttribute('aria-label', /毛巾/);
  await expect(page.locator('#canvas')).not.toHaveAttribute('aria-label', /undefined/i);
  await roughness.evaluate((input) => {
    input.value = '0';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#canvas')).toHaveAttribute('aria-label', /理想光滑/);
});

test('task prompts come before collapsed explanations', async ({ page }) => {
  for (const [tabName, panelId] of [[/牛顿第一定律/, 'newton'], [/惯性现象/, 'inertia'], [/二力平衡/, 'balance']]) {
    await page.getByRole('tab', { name: tabName }).click();
    await expect(page.locator(`#panel-${panelId} .task-prompt`)).toBeVisible();
    const explanation = page.locator(`#panel-${panelId} details.concept-details`);
    await expect(explanation).toHaveCount(1);
    await expect(explanation).not.toHaveAttribute('open', '');
    await explanation.locator('summary').focus();
    await explanation.locator('summary').press('Enter');
    await expect(explanation).toHaveAttribute('open', '');
  }
});

test('quiz options preserve the first answer, feedback, and score across navigation', async ({ page }) => {
  await page.getByRole('tab', { name: /知识闯关/ }).click();
  const rightAnswer = page.locator('#quizOpts button[data-answer="2"]');
  await expect(rightAnswer).toHaveCount(1);
  await rightAnswer.focus();
  await rightAnswer.press('Enter');
  await expect(page.locator('#quizResult')).toContainText('回答正确');
  await expect(rightAnswer).toHaveAttribute('aria-pressed', 'true');
  await expect(rightAnswer).toBeDisabled();
  await expect(page.locator('#qCorrect')).toHaveText('1');
  await expect(page.locator('#btnNextQ')).toBeFocused();

  await page.locator('#btnNextQ').click();
  const wrongAnswer = page.locator('#quizOpts button[data-answer="0"]');
  await wrongAnswer.click();
  await expect(page.locator('#quizResult')).toContainText('回答错误');
  await page.locator('#btnPrevQ').click();
  await expect(page.locator('#quizResult')).toContainText('回答正确');
  await expect(page.locator('#quizOpts button[aria-pressed="true"]')).toHaveAttribute('data-answer', '2');
  await expect(page.locator('#qCorrect')).toHaveText('1');
  await page.locator('#quizOpts button[data-answer="1"]').dispatchEvent('click');
  await expect(page.locator('#quizOpts button[aria-pressed="true"]')).toHaveAttribute('data-answer', '2');
  await expect(page.locator('#qCorrect')).toHaveText('1');
});

test('three distinct first-correct answers preserve the existing page completion threshold', async ({ page }) => {
  await page.getByRole('tab', { name: /知识闯关/ }).click();
  const firstCorrectAnswers = [2, 3, 1];
  for (let index = 0; index < firstCorrectAnswers.length; index += 1) {
    await page.locator(`#quizOpts button[data-answer="${firstCorrectAnswers[index]}"]`).click();
    const record = await page.evaluate(() => localStorage.getItem('kv-physics-middle-progress'));
    if (index < 2) expect(record).toBeNull();
    else expect(JSON.parse(record)['motion-force']).toBeTruthy();
    if (index < 2) await page.locator('#btnNextQ').click();
  }
  await page.locator('#btnPrevQ').click();
  await page.locator('#quizOpts button[data-answer="0"]').dispatchEvent('click');
  await expect(page.locator('#qCorrect')).toHaveText('3');
});

test('reduced-motion playback advances once without scheduling animation frames', async ({ page }) => {
  await page.addInitScript(() => {
    const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window);
    window.__motionFrames = 0;
    window.requestAnimationFrame = (callback) => {
      window.__motionFrames += 1;
      return nativeRequestAnimationFrame(callback);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const start = page.locator('#btnStart');
  await expect(start).toHaveText(/单步/);
  await start.click();
  await page.waitForTimeout(100);
  await expect.poll(() => page.evaluate(() => window.__motionFrames)).toBe(0);
  await expect(start).toHaveText(/单步/);
});

test('320px layout keeps visible controls at least 44px tall without horizontal overflow', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 640 });
    for (const tabName of [/牛顿第一定律/, /惯性现象/, /二力平衡/, /知识闯关/]) {
      await page.getByRole('tab', { name: tabName }).click();
      const metrics = await page.evaluate(() => {
        const visible = (element) => element.getClientRects().length > 0;
        const controls = [...document.querySelectorAll('button, input[type="range"], summary')].filter(visible);
        const valueRightGutter = Math.min(...[...document.querySelectorAll('.slider-row .val')].filter(visible)
          .map((value) => document.documentElement.clientWidth - value.getBoundingClientRect().right));
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          minTargetHeight: Math.min(...controls.map((control) => control.getBoundingClientRect().height)),
          valueRightGutter,
        };
      });
      expect(metrics.overflow).toBe(0);
      expect(metrics.minTargetHeight).toBeGreaterThanOrEqual(44);
      if (tabName.source.includes('牛顿') || tabName.source.includes('惯性') || tabName.source.includes('二力')) {
        expect(metrics.valueRightGutter).toBeGreaterThanOrEqual(0);
      }
    }
  }
});
