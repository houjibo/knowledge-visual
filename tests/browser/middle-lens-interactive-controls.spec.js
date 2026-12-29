const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/middle/lens.html');
});

test('四个透镜主题支持键盘页签与按需解释', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const tablist = page.getByRole('tablist', { name: '透镜学习模式' });
  const tabs = tablist.getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(panel).toHaveAttribute('aria-labelledby', await tabs.nth(0).getAttribute('id'));
  await expect(page.locator('#lens-task-prompt')).toBeVisible();
  await expect(page.locator('#lens-explanations')).toHaveJSProperty('open', false);

  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', await tabs.nth(1).getAttribute('id'));
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();

  const layout = await tabs.evaluateAll(nodes => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    heights: nodes.map(node => node.getBoundingClientRect().height),
  }));
  expect(layout.overflow).toBe(0);
  expect(Math.min(...layout.heights)).toBeGreaterThanOrEqual(44);
});

test('透镜选择按钮、滑杆读数与画布说明同步', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await tabs.nth(1).click();
  let convex = page.getByRole('button', { name: '凸透镜' });
  let concave = page.getByRole('button', { name: '凹透镜' });
  await expect(convex).toHaveAttribute('aria-pressed', 'true');
  await expect(concave).toHaveAttribute('aria-pressed', 'false');
  await concave.click();
  await expect(concave).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel .info-grid')).toContainText('发散');
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /发散/);

  await tabs.nth(2).click();
  const camera = page.getByRole('button', { name: '照相机' });
  const projector = page.getByRole('button', { name: '投影仪' });
  await expect(camera).toHaveAttribute('aria-pressed', 'true');
  await projector.click();
  await expect(projector).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel h3')).toContainText('投影仪');
  await expect(page.locator('#lens-explanations')).toHaveJSProperty('open', false);

  await tabs.nth(0).click();
  const objectDistance = page.getByRole('slider', { name: '物距 u' });
  await objectDistance.focus();
  await objectDistance.press('ArrowRight');
  await expect(objectDistance).toBeFocused();
  await expect(objectDistance).toHaveValue('181');
  await expect(objectDistance).toHaveAttribute('aria-valuetext', /181/);
  await expect(page.locator('#cv')).toHaveAttribute('aria-label', /物距/);
});

test('闯关反馈和题目进度跨主题切换保留并按不同题目计分', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await tabs.nth(3).click();
  const options = page.locator('.quiz-opt');
  await expect(options).toHaveCount(4);
  await expect(options.first()).toHaveJSProperty('tagName', 'BUTTON');
  const result = page.locator('#qres');
  await expect(result).toHaveAttribute('role', 'status');
  await expect(result).toHaveAttribute('aria-live', 'polite');

  await page.getByRole('button', { name: 'B. 会聚' }).click();
  await expect(result).toContainText('正确');
  expect(await page.evaluate(() => PageProgress.isDone('lens'))).toBe(false);
  await tabs.nth(2).click();
  await tabs.nth(3).click();
  await expect(page.locator('.quiz-q')).toContainText('凸透镜对光线的作用');
  await expect(result).toContainText('正确');
  await expect(page.getByRole('button', { name: 'B. 会聚' })).toHaveAttribute('aria-disabled', 'true');
  expect(await page.evaluate(() => PageProgress.isDone('lens'))).toBe(false);

  await page.getByRole('button', { name: '下一题' }).click();
  await expect(options.nth(0)).toBeFocused();
  await page.getByRole('button', { name: 'B. 倒立缩小实像' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('button', { name: 'D. u < f' }).click();
  await page.getByRole('button', { name: '下一题' }).click();
  await page.getByRole('button', { name: 'C. 倒立放大实像' }).click();
  expect(await page.evaluate(() => PageProgress.isDone('lens'))).toBe(true);
});

test('闯关动画在普通模式切出后停止', async ({ page }) => {
  await page.evaluate(() => {
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    window.__lensQuestionDraws = 0;
    CanvasRenderingContext2D.prototype.fillText = function (value, ...args) {
      if (String(value) === '?') window.__lensQuestionDraws += 1;
      return fillText.call(this, value, ...args);
    };
  });
  const tabs = page.getByRole('tab');
  await tabs.nth(3).click();
  await expect.poll(() => page.evaluate(() => window.__lensQuestionDraws)).toBeGreaterThan(2);
  await tabs.nth(1).click();
  const stoppedAt = await page.evaluate(() => window.__lensQuestionDraws);
  await page.waitForTimeout(120);
  expect(await page.evaluate(() => window.__lensQuestionDraws)).toBe(stoppedAt);
});

test('减少动态偏好下闯关画布保持静态', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    window.__lensQuestionDraws = 0;
    CanvasRenderingContext2D.prototype.fillText = function (value, ...args) {
      if (String(value) === '?') window.__lensQuestionDraws += 1;
      return fillText.call(this, value, ...args);
    };
  });
  await page.getByRole('tab').nth(3).click();
  await page.waitForTimeout(120);
  expect(await page.evaluate(() => window.__lensQuestionDraws)).toBe(1);
});
