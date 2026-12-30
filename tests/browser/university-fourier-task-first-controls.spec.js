const {test, expect} = require('@playwright/test');

test('三个傅里叶主题支持页签键盘导航', async ({page}) => {
  await page.goto('/math/uni/fourier-analysis.html');
  const tabs = page.getByRole('tablist', {name: '傅里叶学习主题'}).getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await expect.poll(() => page.evaluate(() => waveAnimationFrame === null)).toBe(true);
  await tabs.nth(0).click();
  await expect.poll(() => page.evaluate(() => waveAnimationFrame !== null)).toBe(true);
  await expect(page.locator('#tab-learn details.explanation')).toHaveCount(2);
  for (const detail of await page.locator('#tab-learn details.explanation').all()) {
    await expect(detail).toHaveJSProperty('open', false);
  }
});

test('先预测方波谐波并可错后重试', async ({page}) => {
  await page.goto('/math/uni/fourier-analysis.html');
  const task = page.locator('#task-fourier');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '所有谐波都有'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '仅奇次谐波'}).click();
  await expect(task.getByRole('status')).toContainText('方波');
  await expect(task.getByRole('button', {name: '仅奇次谐波'})).toBeDisabled();
});

test('波形按钮状态和两个画布摘要同步', async ({page}) => {
  await page.goto('/math/uni/fourier-analysis.html');
  const waves = page.locator('#waveSwitch button');
  await expect(waves).toHaveCount(3);
  await expect(waves.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#waveSwitch').scrollIntoViewIfNeeded();
  await waves.nth(1).click();
  await expect(waves.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#waveCanvas')).toHaveAttribute('aria-label', /锯齿波.*谐波/);
  await expect(page.locator('#specCanvas')).toHaveAttribute('aria-label', /锯齿波.*频谱/);
});

test('谐波项数和速度滑杆具名并同步读数', async ({page}) => {
  await page.goto('/math/uni/fourier-analysis.html');
  const terms = page.locator('#nSlider');
  const speed = page.locator('#spdSlider');
  await expect(terms).toHaveAccessibleName('谐波项数 N');
  await expect(speed).toHaveAccessibleName('播放速度');
  await expect(terms).toHaveAttribute('aria-valuetext', '3 项谐波');
  await terms.evaluate(input => { input.value = '7'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(terms).toHaveAttribute('aria-valuetext', '7 项谐波');
  await expect(page.locator('#nVal')).toHaveText('7');
  await expect(page.locator('#errReadout')).toContainText('N=7');
  await speed.evaluate(input => { input.value = '80'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(speed).toHaveAttribute('aria-valuetext', '0.8 倍');
  await expect(page.locator('#spdVal')).toHaveText('0.8×');
});

test('练习同一关重复检查只计一次完成', async ({page}) => {
  await page.addInitScript(() => { window.fourierMarks = []; });
  await page.goto('/math/uni/fourier-analysis.html');
  await page.evaluate(() => { PageProgress.markDone = key => window.fourierMarks.push(key); });
  await page.locator('.tab[data-tab="practice"]').click();
  const slider = page.locator('#pnSlider');
  await slider.evaluate(input => { input.value = '1'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await page.locator('#pCheck').click();
  await expect(page.locator('#pCheck')).toBeDisabled();
  expect(await page.evaluate(() => window.fourierMarks)).toEqual([]);
  await page.locator('#pNext').click();
  await slider.evaluate(input => { input.value = '9'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await page.locator('#pCheck').click();
  expect(await page.evaluate(() => window.fourierMarks)).toEqual(['fourier-analysis']);
  await expect(page.locator('#pCheck')).toBeDisabled();
  expect(await page.evaluate(() => window.fourierMarks)).toEqual(['fourier-analysis']);
});

test('测验原生按钮首答后锁定并允许重做新一轮', async ({page}) => {
  await page.goto('/math/uni/fourier-analysis.html');
  await page.locator('.tab[data-tab="quiz"]').click();
  const options = page.locator('#quiz-opts button');
  await expect(options).toHaveCount(4);
  await options.nth(0).click();
  await expect(options.nth(0)).toBeDisabled();
  await page.locator('#quiz-next').click();
  await page.locator('#quiz-opts button').nth(1).click();
  await page.locator('#quiz-next').click();
  await page.locator('#quiz-opts button').nth(1).click();
  await page.locator('#quiz-next').click();
  await page.locator('#quiz-opts button').nth(2).click();
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await page.locator('#quiz-submit').click();
  await expect(page.locator('#quiz-result')).toContainText('3/4');
  await page.locator('#quiz-prev').click();
  await page.locator('#quiz-prev').click();
  await page.locator('#quiz-prev').click();
  await expect(page.locator('#quiz-opts button').nth(0)).toBeDisabled();
  await page.locator('#quiz-retry').click();
  await expect(page.locator('#quiz-opts button').nth(0)).toBeEnabled();
});

test('320px 先显示任务与控件，画布不溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/math/uni/fourier-analysis.html');
  await page.locator('.tab[data-tab="practice"]').click();
  await expect(page.locator('#tab-practice details.explanation')).toHaveJSProperty('open', false);
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    panelTop: document.querySelector('#tab-practice .panel').getBoundingClientRect().top,
    canvasTop: document.querySelector('#pCanvas').getBoundingClientRect().top,
    panelBeforeCanvas: Boolean(document.querySelector('#tab-practice .panel').compareDocumentPosition(document.querySelector('#pCanvas')) & Node.DOCUMENT_POSITION_FOLLOWING),
    taskTop: document.querySelector('#pTarget').getBoundingClientRect().top,
    targets: [...document.querySelectorAll('.tab, .wave-btn, #pCheck, #pNext, input[type="range"]')]
      .filter(node => node.getBoundingClientRect().height > 0)
      .map(node => node.getBoundingClientRect().height)
  }));
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.panelTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.panelBeforeCanvas).toBe(true);
  expect(metrics.taskTop).toBeLessThan(metrics.canvasTop);
  expect(Math.min(...metrics.targets)).toBeGreaterThanOrEqual(44);
});
