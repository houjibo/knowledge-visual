const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/math/uni/ode.html');
});

test('six ODE topics are keyboard tabs with one active panel', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(6);
  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(1).press('End');
  await expect(tabs.nth(5)).toBeFocused();
  await expect(tabs.nth(5)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#panel')).toHaveAttribute('aria-labelledby', await tabs.nth(5).getAttribute('id'));
});

test('all six parameter sliders have associated labels and update spoken values', async ({ page }) => {
  const cases = [
    ['field', '#y0Slider', /初始值/, '#y0Val'],
    ['field', '#kSlider', /参数|增长率/, '#kVal'],
    ['numeric', '#nSlider', /步数/, '#nVal'],
    ['phase', '#gammaSlider', /阻尼/, '#gammaVal'],
    ['phase', '#omegaSlider', /频率/, '#omegaVal'],
    ['application', '#appSlider', /参数/, '#appVal'],
  ];
  for (const [topic, selector, label, value] of cases) {
    await page.locator(`.tabs [data-mode="${topic}"]`).click();
    const slider = page.locator(selector);
    await expect(slider).toHaveAccessibleName(label);
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', label);
    await expect(page.locator(value)).not.toBeEmpty();
  }
});

test('ODE families expose selected state and keep the visible model in sync', async ({ page }) => {
  await page.locator('.tabs [data-mode="field"]').click();
  const logistic = page.locator('.ode-btn[data-ode="logistic"]');
  await expect(logistic).toHaveAttribute('aria-pressed', 'false');
  await logistic.focus();
  await logistic.press('Enter');
  await expect(logistic).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eqDisplay')).toContainText('Logistic');
  await expect(page.locator('#eqTypeDisplay')).toHaveText('一阶非线性');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /Logistic/);
  await page.locator('.ode-btn[data-ode="harmonic"]').click();
  await expect(page.locator('#eqTypeDisplay')).toHaveText('二阶线性');
});

test('numerical methods are keyboard buttons and update the accuracy order', async ({ page }) => {
  await page.locator('.tabs [data-mode="numeric"]').click();
  const rk4 = page.locator('.mode-btn[data-method="rk4"]');
  await expect(rk4).toHaveAttribute('aria-pressed', 'false');
  await rk4.focus();
  await rk4.press('Space');
  await expect(rk4).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#orderDisplay')).toHaveText('O(h⁴)');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /RK4/);
});

test('application models expose selected state and update their accessible summary', async ({ page }) => {
  await page.locator('.tabs [data-mode="application"]').click();
  const cooling = page.locator('.ode-btn[data-app="cooling"]');
  await cooling.focus();
  await cooling.press('Enter');
  await expect(cooling).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /冷却/);
});

test('model choice and slider values survive a topic switch', async ({ page }) => {
  await page.locator('.tabs [data-mode="field"]').click();
  await page.locator('.ode-btn[data-ode="logistic"]').click();
  const parameter = page.locator('#kSlider');
  await parameter.focus();
  await parameter.press('ArrowRight');
  const savedParameter = await parameter.inputValue();
  await page.locator('.tabs [data-mode="concept"]').click();
  await page.locator('.tabs [data-mode="field"]').click();
  await expect(page.locator('.ode-btn[data-ode="logistic"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#kSlider')).toHaveValue(savedParameter);
  await expect(page.locator('#eqDisplay')).toContainText('Logistic');
});

test('each learning mode offers a short task before collapsed explanations', async ({ page }) => {
  for (const topic of ['concept', 'field', 'numeric', 'phase', 'application']) {
    await page.locator(`.tabs [data-mode="${topic}"]`).click();
    const panel = page.locator('#panelContent');
    await expect(panel.locator('.task-prompt')).toBeVisible();
    const details = panel.locator('details.concept-details');
    await expect(details).toHaveCount(1);
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await details.locator('summary').press('Enter');
    await expect(details).toHaveAttribute('open', '');
  }
});

test('quiz answers are buttons, expose live feedback, and preserve the first answer across topics', async ({ page }) => {
  await page.locator('.tabs [data-mode="quiz"]').click();
  const question = page.locator('.quiz-q');
  const options = page.locator('.quiz-opt');
  await expect(options).toHaveCount(4);
  await options.nth(1).focus();
  await options.nth(1).press('Enter');
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(options.nth(1)).toBeDisabled();
  await expect(page.locator('#feedback')).toHaveAttribute('aria-live', 'polite');
  await expect(page.locator('#feedback')).toContainText(/正确答案|错误/);
  await page.locator('.tabs [data-mode="phase"]').click();
  await page.locator('.tabs [data-mode="quiz"]').click();
  await expect(question).toBeVisible();
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quizScore')).toContainText('0');
});

test('two distinct correct first answers meet the existing ODE completion threshold', async ({ page }) => {
  await page.locator('.tabs [data-mode="quiz"]').click();
  await page.locator('.quiz-opt').nth(0).click();
  await page.locator('#nextq').click();
  await page.locator('.quiz-opt').nth(0).click();
  await expect(page.locator('#quizScore')).toContainText('2');
  await expect.poll(() => page.evaluate(() => {
    const progress = JSON.parse(localStorage.getItem('kv-math-progress-v2') || '{}');
    return Boolean(progress['uni:ode']);
  })).toBe(true);
});

test('canvas has a concise accessible description that updates with the selected model', async ({ page }) => {
  const canvas = page.locator('#cv');
  await expect(canvas).toHaveAttribute('role', 'img');
  await expect(canvas).toHaveAttribute('aria-label', /常微分方程/);
  await page.locator('.tabs [data-mode="numeric"]').click();
  await page.locator('.mode-btn[data-method="heun"]').click();
  await expect(canvas).toHaveAttribute('aria-label', /改进欧拉|Heun/);
});

test('320px layout keeps every topic and visible control reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const topic of ['concept', 'field', 'numeric', 'phase', 'application', 'quiz']) {
    await page.locator(`.tabs [data-mode="${topic}"]`).click();
    const metrics = await page.evaluate(() => {
      const visible = element => element.getClientRects().length > 0;
      const controls = [...document.querySelectorAll('button, input, select, summary')].filter(visible);
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        minHeight: Math.min(...controls.map(element => element.getBoundingClientRect().height)),
      };
    });
    expect(metrics.overflow, `${topic} overflow`).toBe(0);
    expect(metrics.minHeight, `${topic} target height`).toBeGreaterThanOrEqual(44);
  }
});
