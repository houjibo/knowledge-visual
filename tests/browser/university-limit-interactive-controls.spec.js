const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/math/uni/limit.html');
});

test('four learning modes are native buttons with keyboard state and visible content', async ({ page }) => {
  const tabs = page.locator('.tabs button[data-mode]');
  expect(await tabs.count()).toBe(4);
  const compute = page.getByRole('button', { name: /极限计算/ });
  await compute.focus();
  await compute.press('Enter');
  await expect(compute).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel h3')).toContainText('逐步求解');
});

test('epsilon function choices are keyboard buttons and expose the selected function', async ({ page }) => {
  const choices = page.locator('#panel button.func-btn[data-fk]');
  expect(await choices.count()).toBe(5);
  const square = page.locator('#panel button[data-fk="x²"]');
  await square.focus();
  await square.press('Space');
  await expect(square).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel .info-grid')).toContainText('x²');
});

test('epsilon and delta sliders have labels, spoken values, and retain keyboard focus', async ({ page }) => {
  const epsilon = page.locator('#epsSlider');
  const delta = page.locator('#deltaSlider');
  await expect(epsilon).toHaveAttribute('aria-valuetext', /ε/);
  await expect(delta).toHaveAttribute('aria-valuetext', /δ/);
  await expect(epsilon).toHaveAccessibleName(/ε/);
  await epsilon.focus();
  await epsilon.press('ArrowRight');
  await expect(page.locator('#epsVal')).toHaveText('0.51');
  await expect(page.locator('#epsSlider')).toBeFocused();
});

test('automatic and manual delta modes synchronize button state', async ({ page }) => {
  const automatic = page.getByRole('button', { name: /自动 δ/ });
  const manual = page.getByRole('button', { name: /手动 δ/ });
  await manual.focus();
  await manual.press('Enter');
  await expect(manual).toHaveAttribute('aria-pressed', 'true');
  await expect(automatic).toHaveAttribute('aria-pressed', 'false');
  await automatic.focus();
  await automatic.press('Space');
  await expect(automatic).toHaveAttribute('aria-pressed', 'true');
});

test('limit calculation advances one step at a time and keeps focus on its control', async ({ page }) => {
  const compute = page.locator('.tabs [data-mode="compute"]');
  await compute.click();
  const next = page.locator('#nextStep');
  await next.focus();
  await next.press('Enter');
  await expect(page.locator('.step.active')).toHaveCount(2);
  await expect(page.locator('#nextStep')).toBeFocused();
  const problems = page.locator('#panel button.func-btn[data-li]');
  expect(await problems.count()).toBe(4);
});

test('continuity examples are selectable with buttons and announce the current example', async ({ page }) => {
  await page.locator('.tabs [data-mode="continuous"]').click();
  const examples = page.locator('#panel button.func-btn[data-ck]');
  expect(await examples.count()).toBe(5);
  const jump = page.locator('#panel button[data-ck="跳跃间断点"]');
  await jump.focus();
  await jump.press('Space');
  await expect(jump).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel')).toContainText('左右极限不等');
});

test('quiz answers retain first responses, focus, score, and live feedback across navigation', async ({ page }) => {
  await page.locator('.tabs [data-mode="quiz"]').click();
  const answers = page.locator('#panel button.quiz-opt');
  expect(await answers.count()).toBe(4);
  const correct = page.locator('#panel button.quiz-opt[data-oi="1"]');
  await correct.focus();
  await correct.press('Enter');
  await expect(page.locator('#quizFb')).toContainText('正确');
  await expect(correct).toHaveAttribute('aria-pressed', 'true');
  await expect(correct).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#nextQ')).toBeFocused();
  await page.locator('#nextQ').click();
  await page.locator('#panel button.quiz-opt[data-oi="0"]').click();
  await expect(page.locator('#quizFb')).toContainText('错误');
  await page.locator('#prevQ').click();
  await expect(page.locator('#quizFb')).toContainText('正确');
  await expect(page.locator('.quiz-score')).toContainText('正确率：50%');
  await page.locator('#panel button.quiz-opt[data-oi="1"]').dispatchEvent('click');
  await expect(page.locator('.quiz-score')).toContainText('正确率：50%');
});

test('task prompts and optional explanations reduce reading before action', async ({ page }) => {
  for (const mode of ['epsilon', 'compute', 'continuous']) {
    await page.locator(`.tabs [data-mode="${mode}"]`).click();
    await expect(page.locator('#panel .task-prompt')).toBeVisible();
    const details = page.locator('#panel details.concept-details');
    await expect(details).toHaveCount(1);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await details.locator('summary').press('Enter');
    await expect(details).toHaveAttribute('open', '');
  }
});

test('reduced-motion preference pauses canvas animation until motion is allowed', async ({ page }) => {
  await page.addInitScript(() => {
    const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window);
    window.__animationFrameRequests = 0;
    window.requestAnimationFrame = (callback) => {
      window.__animationFrameRequests += 1;
      return nativeRequestAnimationFrame(callback);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.waitForTimeout(100);
  await expect.poll(() => page.evaluate(() => window.__animationFrameRequests)).toBe(0);
  const transitionSeconds = await page.locator('.tab').first().evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration));
  expect(transitionSeconds).toBeLessThanOrEqual(0.001);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(() => page.evaluate(() => window.__animationFrameRequests)).toBeGreaterThan(1);
});

test('320px layout keeps all visible controls reachable without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const mode of ['epsilon', 'compute', 'continuous', 'quiz']) {
    await page.locator(`.tabs [data-mode="${mode}"]`).click();
    const metrics = await page.evaluate(() => {
      const visible = (element) => element.getClientRects().length > 0;
      const controls = [...document.querySelectorAll('button')].filter(visible);
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        minTargetHeight: Math.min(...controls.map((control) => control.getBoundingClientRect().height)),
        headingTop: document.querySelector('h1').getBoundingClientRect().top,
        tabsBottom: document.querySelector('.tabs').getBoundingClientRect().bottom,
      };
    });
    expect(metrics.overflow, `${mode} horizontal overflow`).toBe(0);
    expect(metrics.minTargetHeight, `${mode} control height`).toBeGreaterThanOrEqual(44);
    expect(metrics.headingTop).toBeLessThan(metrics.tabsBottom);
  }
});

test('shared canvas has a named image and a linked non-live description', async ({ page }) => {
  const canvas = page.getByRole('img', { name: '极限与连续学习图表' });
  await expect(canvas).toHaveAttribute('aria-describedby', 'canvas-description');
  await expect(page.locator('#canvas-description')).toContainText('ε-δ');
  await expect(page.locator('#canvas-description')).toContainText('sin(x)/x');
  await expect(canvas).not.toHaveAttribute('aria-live');
});

test('epsilon canvas description follows selected function and parameters', async ({ page }) => {
  const description = page.locator('#canvas-description');
  await page.locator('#epsSlider').focus();
  await page.locator('#epsSlider').press('ArrowRight');
  await expect(description).toContainText('0.51');
  await page.locator('#panel button[data-fk="x²"]').click();
  await expect(description).toContainText('x²');
  await expect(description).toContainText('x₀=2');
  await page.locator('#manualBtn').click();
  await page.locator('#deltaSlider').focus();
  await page.locator('#deltaSlider').press('ArrowRight');
  const deltaValue = await page.locator('#deltaVal').textContent();
  await expect(description).toContainText(`手动 δ=${deltaValue}`);
});

test('canvas description follows calculation, continuity, and decorative quiz modes', async ({ page }) => {
  const description = page.locator('#canvas-description');
  await page.locator('.tabs [data-mode="compute"]').click();
  await expect(description).toContainText('极限计算');
  await page.locator('#nextStep').click();
  await expect(description).toContainText('第 2 步');

  await page.locator('.tabs [data-mode="continuous"]').click();
  await page.locator('#panel button[data-ck="跳跃间断点"]').click();
  await expect(description).toContainText('跳跃间断点');

  await page.locator('.tabs [data-mode="quiz"]').click();
  await expect(description).toContainText('装饰');
  await page.locator('#panel button.quiz-opt[data-oi="0"]').click();
  await expect(description).toContainText('已回答 1 题');
  await page.locator('#nextQ').click();
  await expect(description).toContainText('第 2 题');
});
