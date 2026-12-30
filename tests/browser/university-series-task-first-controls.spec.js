const {test, expect} = require('@playwright/test');

async function openTopic(page, name) {
  await page.getByRole('tab', {name}).click();
  return page.getByRole('tabpanel');
}

test('四个主题页签有语义关系并支持方向键、Home 与 End', async ({page}) => {
  await page.goto('/math/uni/series.html');
  const list = page.getByRole('tablist', {name: '级数主题'});
  const tabs = list.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'topic-numseries');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'topic-quiz');
});

test('数项级数先预测，切换类型会重置并同步部分和', async ({page}) => {
  await page.goto('/math/uni/series.html');
  const task = page.locator('#task-numseries');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '持续无界增长'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '靠近有限极限'}).click();
  await expect(task.getByRole('status')).toContainText('1.0000');
  await expect(task).toHaveAttribute('data-complete', 'true');

  await page.locator('#selSeriesType').selectOption('harmonic');
  await expect(task).toHaveAttribute('data-complete', 'false');
  await task.getByRole('button', {name: '持续无界增长'}).click();
  await expect(task.getByRole('status')).toContainText('发散');
  const slider = page.locator('#sliderN');
  await expect(slider).toHaveAccessibleName('部分和项数 N');
  await slider.evaluate(input => { input.value = '40'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(slider).toHaveAttribute('aria-valuetext', '40 项');
  await expect(page.locator('#lblN')).toHaveText('40 项');
  await expect(page.locator('#cvNumSeries')).toHaveAttribute('aria-label', /调和级数.*40 项/);

  await page.locator('#selSeriesType').selectOption('pseries');
  await task.getByRole('button', {name: '靠近有限极限'}).click();
  await expect(task.getByRole('status')).toContainText('1.6449');
  await page.locator('#selSeriesType').selectOption('alternating');
  await task.getByRole('button', {name: '靠近有限极限'}).click();
  await expect(task.getByRole('status')).toContainText('0.6931');
});

test('幂级数任务说明收敛半径，阶数和视图有标签', async ({page}) => {
  await page.goto('/math/uni/series.html');
  const panel = await openTopic(page, '幂级数');
  const task = panel.locator('#task-power');
  await task.getByRole('button', {name: '任意范围都准确'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '超出收敛半径不保证'}).click();
  await expect(task.getByRole('status')).toContainText('收敛半径');
  await page.locator('#selPowerFunc').selectOption('ln');
  await expect(page.locator('#statRadius')).toHaveText('1');
  await expect(page.locator('#cvPower')).toHaveAttribute('aria-label', /ln\(1\+x\).*R=1/);
  await expect(panel.locator('details.explanation').first()).not.toHaveAttribute('open', '');
  await panel.locator('details.explanation').first().locator('summary').click();
  await expect(panel.locator('details.explanation').first()).toHaveAttribute('open', '');
  await expect(page.locator('#sliderOrder')).toHaveAccessibleName('泰勒展开阶数');
  await expect(page.locator('#sliderRange')).toHaveAccessibleName('幂级数视图范围');
  await page.locator('#sliderOrder').evaluate(input => { input.value = '8'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#sliderOrder')).toHaveAttribute('aria-valuetext', '8 阶');
  await expect(page.locator('#lblOrder')).toHaveText('8 阶');
  await page.locator('#sliderRange').evaluate(input => { input.value = '5.5'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#sliderRange')).toHaveAttribute('aria-valuetext', '正负 5.5');
  await expect(page.locator('#lblRange')).toHaveText('±5.5');
});

test('傅里叶预测吉布斯特征并更新波形摘要', async ({page}) => {
  await page.goto('/math/uni/series.html');
  const panel = await openTopic(page, '傅里叶级数');
  const task = panel.locator('#task-fourier');
  await expect(page.locator('#statGibbs')).toHaveText(/^9\.\d%$/);
  await task.getByRole('button', {name: '增加谐波后过冲消失'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '过冲仍在跳变附近'}).click();
  await expect(task.getByRole('status')).toContainText('不会消失');
  await page.locator('#selWave').selectOption('triangle');
  await expect(page.locator('#cvFourier')).toHaveAttribute('aria-label', /三角波.*5 个谐波/);
  await expect(page.locator('#statGibbs')).toHaveText('无');
  await page.locator('#sliderHarm').evaluate(input => { input.value = '15'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#cvFourier')).toHaveAttribute('aria-label', /三角波.*15 个谐波/);
  await expect(page.locator('#sliderHarm')).toHaveAccessibleName('傅里叶谐波数');
});

test('五题测验锁首答并保留三题正确完成门槛', async ({page}) => {
  await page.addInitScript(() => { window.seriesProgressMarks = []; });
  await page.goto('/math/uni/series.html');
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.seriesProgressMarks.push(key);
  });
  await openTopic(page, '互动练习');
  const boxes = page.locator('.quiz-box');
  await expect(boxes).toHaveCount(5);
  for (let index = 0; index < 5; index++) {
    const answer = await page.evaluate(i => currentQuiz[i].ans, index);
    await boxes.nth(index).locator('.quiz-opt').nth(index < 2 ? answer : (answer + 1) % 4).click();
    await expect(boxes.nth(index).locator('.quiz-opt')).toHaveCount(4);
    await expect(boxes.nth(index).locator('.quiz-opt').first()).toBeDisabled();
    await expect(boxes.nth(index).locator('[role="status"]')).toBeFocused();
  }
  await expect(page.locator('#quizScore')).toContainText('2 / 5');
  expect(await page.evaluate(() => window.seriesProgressMarks)).toEqual([]);
  await page.locator('#btnNewQuiz').click();
  await expect(page.locator('#quizScore')).toHaveText('0 / 0');
  for (let index = 0; index < 5; index++) {
    const answer = await page.evaluate(i => currentQuiz[i].ans, index);
    await page.locator('.quiz-box').nth(index).locator('.quiz-opt').nth(index < 3 ? answer : (answer + 1) % 4).click();
  }
  await expect(page.locator('#quizScore')).toContainText('3 / 5');
  expect(await page.evaluate(() => window.seriesProgressMarks)).toEqual(['series']);
});

test('实验动画可手动停止，离开主题时清理计时器', async ({page}) => {
  await page.goto('/math/uni/series.html');
  const seriesAnimation = page.locator('#btnAnimate');
  const itemCount = page.locator('#sliderN');
  await seriesAnimation.click();
  await expect(seriesAnimation).toHaveAttribute('aria-pressed', 'true');
  await expect(seriesAnimation).toContainText('停止');
  await page.waitForTimeout(220);
  const advancedItems = Number(await itemCount.inputValue());
  expect(advancedItems).toBeGreaterThan(1);
  await seriesAnimation.click();
  await expect(seriesAnimation).toHaveAttribute('aria-pressed', 'false');
  const stoppedItems = await itemCount.inputValue();
  await page.waitForTimeout(180);
  await expect(itemCount).toHaveValue(stoppedItems);

  await seriesAnimation.click();
  await page.waitForTimeout(180);
  await page.getByRole('tab', {name: '幂级数'}).click();
  await expect(seriesAnimation).toHaveAttribute('aria-pressed', 'false');
  const currentItems = await itemCount.inputValue();
  await page.waitForTimeout(180);
  await expect(itemCount).toHaveValue(currentItems);

  const waveAnimation = page.locator('#btnWaveAnimate');
  await page.getByRole('tab', {name: '傅里叶级数'}).click();
  await waveAnimation.click();
  await expect(waveAnimation).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(180);
  await page.getByRole('tab', {name: '互动练习'}).click();
  await expect(waveAnimation).toHaveAttribute('aria-pressed', 'false');
  const harmonics = await page.locator('#sliderHarm').inputValue();
  await page.waitForTimeout(180);
  await expect(page.locator('#sliderHarm')).toHaveValue(harmonics);
});

test('320px 先看到任务和控制，页头避开导航且无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/math/uni/series.html');
  const metrics = await page.evaluate(() => {
    const task = document.querySelector('#task-numseries').getBoundingClientRect();
    const controls = document.querySelector('#sliderN').getBoundingClientRect();
    const canvas = document.querySelector('#cvNumSeries').getBoundingClientRect();
    const heading = document.querySelector('header h1').getBoundingClientRect();
    const navigation = document.querySelector('.kv-nav').getBoundingClientRect();
    return {width: document.documentElement.scrollWidth, taskBottom: task.bottom, controlsTop: controls.top, canvasTop: canvas.top, headingBelowNavigation: heading.top >= navigation.bottom};
  });
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.taskBottom).toBeLessThan(740);
  expect(metrics.controlsTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.headingBelowNavigation).toBe(true);
  expect(await page.locator('#task-numseries button').first().evaluate(button => button.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
});
