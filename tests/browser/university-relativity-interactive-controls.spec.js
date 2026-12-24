const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/uni/relativity.html');
});

test('six relativity topics use keyboard tabs and expose the selected panel', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(6);
  const first = tabs.nth(0);
  const second = tabs.nth(1);
  await first.focus();
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-length')).toBeVisible();
  await expect(page.locator('#sec-time')).toBeHidden();
  await second.press('End');
  await expect(tabs.nth(5)).toBeFocused();
  await tabs.nth(5).press('Enter');
  await expect(tabs.nth(5)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-quiz')).toBeVisible();
});

test('six range controls have labels, spoken values, and synchronized displays', async ({ page }) => {
  const cases = [
    ['time', '#timeSpeed', /时间膨胀.*速度/, '#timeSpeedVal'],
    ['length', '#lengthSpeed', /长度收缩.*速度/, '#lengthSpeedVal'],
    ['mass', '#massInput', /质量.*kg|千克/, '#massVal'],
    ['twin', '#twinSpeed', /双生子.*速度/, '#twinSpeedVal'],
    ['twin', '#twinTime', /飞船.*时间.*年/, '#twinTimeVal'],
    ['spacetime', '#stSpeed', /时空图.*速度/, '#stSpeedVal'],
  ];
  await expect(page.locator('input[type="range"]')).toHaveCount(6);
  for (const [topic, selector, label, valueSelector] of cases) {
    await page.locator(`.tabs [data-tab="${topic}"]`).click();
    const slider = page.locator(selector);
    await expect(slider).toHaveAccessibleName(label);
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).toBeFocused();
    await expect(slider).toHaveAttribute('aria-valuetext', label);
    await expect(page.locator(valueSelector)).not.toBeEmpty();
  }
});

test('object and diagram selectors have associated labels', async ({ page }) => {
  await page.locator('.tabs [data-tab="length"]').click();
  await expect(page.locator('#lengthObject')).toHaveAccessibleName(/长度收缩.*物体/);
  await page.locator('.tabs [data-tab="spacetime"]').click();
  await expect(page.locator('#stOption')).toHaveAccessibleName(/时空图.*显示/);
});

test('learning panels give a short task before collapsed explanations', async ({ page }) => {
  for (const topic of ['time', 'length', 'mass', 'twin', 'spacetime']) {
    await page.locator(`.tabs [data-tab="${topic}"]`).click();
    const panel = page.locator(`#sec-${topic}`);
    await expect(panel.locator('.task-prompt')).toBeVisible();
    const details = panel.locator('details.concept-details');
    expect(await details.count()).toBeGreaterThan(0);
    for (let index = 0; index < await details.count(); index += 1) {
      await expect(details.nth(index)).not.toHaveAttribute('open', '');
    }
    await details.first().locator('summary').focus();
    await details.first().locator('summary').press('Enter');
    await expect(details.first()).toHaveAttribute('open', '');
  }
});

test('time and length demonstrations expose keyboard playback state', async ({ page }) => {
  const time = page.locator('#timeStartBtn');
  await expect(time).toHaveAttribute('aria-pressed', 'false');
  await time.focus();
  await time.press('Space');
  await expect(time).toHaveAttribute('aria-pressed', 'true');
  await time.press('Space');
  await expect(time).toHaveAttribute('aria-pressed', 'false');
  const length = page.locator('#lengthAnimate');
  await page.locator('.tabs [data-tab="length"]').click();
  await expect(length).toHaveAttribute('aria-pressed', 'false');
  await length.focus();
  await length.press('Enter');
  await expect(length).toHaveAttribute('aria-pressed', 'true');
  await length.press('Enter');
  await expect(length).toHaveAttribute('aria-pressed', 'false');
});

test('reduced motion prevents automatic loops and advances requested demonstrations once', async ({ page }) => {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    window.__relativityFrames = 0;
    window.requestAnimationFrame = callback => {
      window.__relativityFrames += 1;
      return request(callback);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.waitForTimeout(100);
  await expect.poll(() => page.evaluate(() => window.__relativityFrames)).toBe(0);
  const before = await page.locator('#properTime').innerText();
  await page.locator('#timeStartBtn').click();
  await expect(page.locator('#properTime')).not.toHaveText(before);
  await expect.poll(() => page.evaluate(() => window.__relativityFrames)).toBe(0);
  await page.locator('.tabs [data-tab="length"]').click();
  await page.locator('#lengthAnimate').click();
  await expect.poll(() => page.evaluate(() => window.__relativityFrames)).toBe(0);
});

test('turning on reduced motion cancels active time and length animation loops', async ({ page }) => {
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    window.__relativityFrames = 0;
    window.requestAnimationFrame = callback => {
      window.__relativityFrames += 1;
      return request(callback);
    };
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => window.__relativityFrames)).toBeGreaterThan(0);
  await page.locator('.tabs [data-tab="length"]').click();
  const length = page.locator('#lengthAnimate');
  await length.click();
  await expect(length).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(length).toHaveAttribute('aria-pressed', 'false');
  const afterPreferenceChange = await page.evaluate(() => window.__relativityFrames);
  await page.waitForTimeout(80);
  await expect.poll(() => page.evaluate(() => window.__relativityFrames)).toBe(afterPreferenceChange);
});

test('quiz answers are buttons, keep the first response, and count each question once', async ({ page }) => {
  await page.locator('.tabs [data-tab="quiz"]').click();
  const firstQuestion = page.locator('.quiz-q').nth(0);
  const options = firstQuestion.locator('button.opt');
  await expect(options).toHaveCount(4);
  await options.nth(0).focus();
  await options.nth(0).press('Enter');
  await expect(options.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(options.nth(0)).toBeDisabled();
  await expect(firstQuestion.locator('.feedback')).toContainText(/错误/);
  await expect(page.locator('#quizScore')).toContainText('0');
  await page.locator('.tabs [data-tab="time"]').click();
  await page.locator('.tabs [data-tab="quiz"]').click();
  await expect(options.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(firstQuestion.locator('.feedback')).toContainText(/错误/);
  await expect(page.locator('#quizScore')).toContainText('0');
});

test('three distinct correct first answers meet the existing completion threshold', async ({ page }) => {
  await page.locator('.tabs [data-tab="quiz"]').click();
  const answers = [1, 2, 0];
  for (let index = 0; index < answers.length; index += 1) {
    await page.locator('.quiz-q').nth(index).locator('button.opt').nth(answers[index]).click();
  }
  await expect(page.locator('#quizScore')).toContainText('3');
  await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('five canvases have concise accessible descriptions that update with parameters', async ({ page }) => {
  for (const id of ['timeCanvas', 'lengthCanvas', 'massCanvas', 'twinCanvas', 'spacetimeCanvas']) {
    await expect(page.locator(`#${id}`)).toHaveAttribute('role', 'img');
    await expect(page.locator(`#${id}`)).toHaveAttribute('aria-label', /相对|时空|质量|长度|时间/);
  }
  await page.locator('#timeSpeed').focus();
  await page.locator('#timeSpeed').press('ArrowRight');
  await expect(page.locator('#timeCanvas')).toHaveAttribute('aria-label', /0\.51 倍光速/);
});

test('twin ages use compact decimals and its accessible description describes return', async ({ page }) => {
  await page.locator('.tabs [data-tab="twin"]').click();
  await expect(page.locator('#travelerAge')).toHaveText(/^\d+(?:\.\d)?岁$/);
  await expect(page.locator('#earthAge')).toHaveText(/^\d+(?:\.\d)?岁$/);
  await expect(page.locator('#twinCanvas')).toHaveAttribute('aria-label', /返航/);
  await expect(page.locator('.twin-arrow')).toHaveCSS('transform', 'none');
});

test('320px layout stays within the viewport and keeps controls at least 44px tall', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const topic of ['time', 'length', 'mass', 'twin', 'spacetime', 'quiz']) {
    await page.locator(`.tabs [data-tab="${topic}"]`).click();
    const metrics = await page.evaluate(() => {
      const visible = element => element.getClientRects().length > 0;
      const controls = [...document.querySelectorAll('button, input, select')].filter(visible);
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        minHeight: Math.min(...controls.map(element => Math.round(element.getBoundingClientRect().height * 100) / 100)),
      };
    });
    expect(metrics.overflow, `${topic} overflow`).toBe(0);
    expect(metrics.minHeight, `${topic} target height`).toBeGreaterThanOrEqual(44);
  }
});

test('initial view presents an observation task before details', async ({ page }) => {
  const metrics = await page.evaluate(() => ({
    characters: Array.from(document.body.innerText.replace(/\s/gu, '')).length,
    detailsOpen: [...document.querySelectorAll('details')].filter(details => details.open).length,
  }));
  expect(metrics.characters).toBeLessThanOrEqual(220);
  expect(metrics.detailsOpen).toBe(0);
  await expect(page.locator('#sec-time .task-prompt')).toBeVisible();
});
