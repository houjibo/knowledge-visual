const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/uni/quantum.html');
});

test('six quantum topics are keyboard buttons and expose their active section', async ({ page }) => {
  const tabs = page.locator('.nav-tabs button[data-sec]');
  expect(await tabs.count()).toBe(6);
  const uncertainty = page.getByRole('button', { name: /测不准原理/ });
  await uncertainty.focus();
  await uncertainty.press('Enter');
  await expect(uncertainty).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sec4')).toBeVisible();
  await expect(page.locator('#sec1')).toBeHidden();
});

test('all eleven parameter sliders have associated labels and readable live values', async ({ page }) => {
  const ranges = page.locator('input[type="range"]');
  expect(await ranges.count()).toBe(11);
  await expect(page.getByLabel('波数 k')).toHaveCount(1);
  const kSlider = page.locator('#kSlider');
  await kSlider.focus();
  await kSlider.press('ArrowRight');
  await expect(kSlider).toHaveAttribute('aria-valuetext', /波数/);
  await expect(page.locator('#kVal')).toHaveText('3.1');
});

test('wavefunction and model toggles expose keyboard state', async ({ page }) => {
  const play = page.locator('#playBtn');
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await play.focus();
  await play.press('Space');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await page.locator('.nav-tabs [data-sec="sec2"]').click();
  const probability = page.locator('#probabilityBtn');
  await probability.focus();
  await probability.press('Enter');
  await expect(probability).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.nav-tabs [data-sec="sec3"]').click();
  const harmonic = page.getByRole('button', { name: '谐振子' });
  await harmonic.focus();
  await harmonic.press('Space');
  await expect(harmonic).toHaveAttribute('aria-pressed', 'true');
});

test('experiment tasks lead each module and longer explanations are collapsed', async ({ page }) => {
  const topics = page.locator('.nav-tabs [data-sec]');
  for (let index = 0; index < 5; index += 1) {
    await topics.nth(index).click();
    const section = page.locator(`#sec${index + 1}`);
    await expect(section.locator('.task-prompt')).toBeVisible();
    const explanation = section.locator('details.concept-details');
    await expect(explanation).toHaveCount(1);
    await expect(explanation).not.toHaveAttribute('open', '');
    await explanation.locator('summary').focus();
    await explanation.locator('summary').press('Enter');
    await expect(explanation).toHaveAttribute('open', '');
  }
});

test('six quiz questions provide keyboard answer buttons and live feedback', async ({ page }) => {
  await page.locator('.nav-tabs [data-sec="sec6"]').click();
  const answers = page.locator('#quizBox button.opt');
  expect(await answers.count()).toBe(24);
  const feedback = page.locator('#quizBox [role="status"]').first();
  await expect(feedback).toBeAttached();
  const firstWrong = page.locator('#quizBox .quiz-item').first().locator('button.opt').first();
  await firstWrong.focus();
  await firstWrong.press('Enter');
  await expect(firstWrong).toHaveAttribute('aria-pressed', 'true');
  await expect(feedback).toContainText('错误');
});

test('section changes keep model content synchronized without resetting the existing questions', async ({ page }) => {
  await page.locator('.nav-tabs [data-sec="sec2"]').click();
  const nSlider = page.locator('#nSlider');
  await nSlider.focus();
  await nSlider.press('ArrowRight');
  await expect(page.locator('#nVal')).toHaveText('2');
  await expect(nSlider).toHaveAttribute('aria-valuetext', /量子数/);
  await page.locator('.nav-tabs [data-sec="sec6"]').click();
  await expect(page.locator('#quizBox .quiz-item')).toHaveCount(6);
});

test('320px layout has no horizontal overflow and keeps visible buttons at least 44px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const metrics = await page.evaluate(() => {
    const visible = (element) => element.getClientRects().length > 0;
    const buttons = [...document.querySelectorAll('button, .nav-tabs [data-sec]')].filter(visible);
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      minButtonHeight: Math.min(...buttons.map((button) => button.getBoundingClientRect().height)),
      headingTop: document.querySelector('h1').getBoundingClientRect().top,
      navTop: document.querySelector('.nav-tabs').getBoundingClientRect().top,
      navBottom: document.querySelector('.nav-tabs').getBoundingClientRect().bottom,
    };
  });
  expect(metrics.overflow).toBe(0);
  expect(metrics.minButtonHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.headingTop).toBeLessThan(metrics.navTop);
  expect(metrics.navBottom).toBeLessThan(page.viewportSize().height);
});
