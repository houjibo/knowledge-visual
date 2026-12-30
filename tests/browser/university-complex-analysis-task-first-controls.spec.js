const {test, expect} = require('@playwright/test');

async function openMode(page, name) {
  await page.getByRole('tab', {name}).click();
  return page.getByRole('tabpanel');
}

test('三个模式页签有关联面板并支持方向键、Home 与 End', async ({page}) => {
  await page.goto('/math/uni/complex-analysis.html');
  const tabs = page.getByRole('tablist', {name: '复变函数模式'}).getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'mode-learn');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'mode-practice');
  await page.keyboard.press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(2)).toBeFocused();
});

test('平方映射先预测，错误可重试且答对后锁定', async ({page}) => {
  await page.goto('/math/uni/complex-analysis.html');
  const task = page.locator('#task-complex-square');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '30°'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '60°'}).click();
  await expect(task.getByRole('status')).toContainText('60°');
  await expect(task).toHaveAttribute('data-complete', 'true');
  await expect(task.getByRole('button')).toHaveCount(3);
  for (const answer of await task.getByRole('button').all()) await expect(answer).toBeDisabled();
});

test('函数选择状态、复平面读数与控件名称同步', async ({page}) => {
  await page.goto('/math/uni/complex-analysis.html');
  const inverse = page.getByRole('button', {name: /1\/z/});
  await inverse.click();
  await expect(inverse).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', {name: /z²/})).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#sample-w')).toHaveText('0.50 - 0.50i');
  await expect(page.locator('#sample-abs')).toHaveText('0.707');
  await expect(page.locator('#wCanvas')).toHaveAttribute('aria-label', /1\/z/);

  const grid = page.locator('#gridN');
  await expect(grid).toHaveAccessibleName('网格密度');
  await grid.evaluate(input => { input.value = '14'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(grid).toHaveAttribute('aria-valuetext', '14 条');
  await expect(page.locator('#gridNv')).toHaveText('14');
  const scale = page.locator('#viewScale');
  await expect(scale).toHaveAccessibleName('视角缩放');
  await scale.evaluate(input => { input.value = '60'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(scale).toHaveAttribute('aria-valuetext', '60 像素/单位');
  await expect(page.locator('#viewScaleV')).toHaveText('60 px/单位');
});

test('三个映射练习按实际参数显示达成状态', async ({page}) => {
  await page.goto('/math/uni/complex-analysis.html');
  await openMode(page, '练习');
  await expect(page.locator('#p-status')).toContainText('达成');

  await page.getByRole('button', {name: /1\/z 内外互换/}).click();
  await expect(page.locator('#p-status')).toContainText('未达成');
  await page.locator('#pR').evaluate(input => { input.value = '0.5'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#p-status')).toContainText('达成');
  await expect(page.locator('#pw-mod')).toHaveText('2.000');

  await page.getByRole('button', {name: /eᶻ 周期条带/}).click();
  await expect(page.locator('#p-status')).toContainText('未达成');
  await page.locator('#pTheta').evaluate(input => { input.value = '0'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(page.locator('#p-status')).toContainText('达成');
  await expect(page.locator('#pw-angle-label')).toHaveText('w 中心辐角');
  await expect(page.locator('#pw-angle')).toHaveText('0°');
});

test('四题测验用按钮锁住首答并保留三题通过门槛', async ({page}) => {
  await page.addInitScript(() => { window.complexProgressMarks = []; });
  await page.goto('/math/uni/complex-analysis.html');
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.complexProgressMarks.push(key);
  });
  await openMode(page, '测验');
  const correct = [1, 0, 1, 1];
  const answerQuestion = async (index, isCorrect) => {
    const options = page.locator('#quiz-opts button');
    await options.nth(isCorrect ? correct[index] : (correct[index] + 1) % 4).click();
    await expect(options).toHaveCount(4);
    for (const option of await options.all()) await expect(option).toBeDisabled();
    await expect(page.locator('#quiz-fb')).toBeFocused();
  };

  await expect(page.locator('#quiz-submit')).toBeDisabled();
  for (let index = 0; index < 4; index++) {
    await answerQuestion(index, index < 2);
    if (index < 3) await page.locator('#quiz-next').click();
  }
  await expect(page.locator('#quiz-submit')).toBeEnabled();
  await page.locator('#quiz-submit').click();
  await expect(page.locator('#quiz-result')).toContainText('2/4');
  expect(await page.evaluate(() => window.complexProgressMarks)).toEqual([]);

  await page.locator('#quiz-retry').click();
  for (let index = 0; index < 4; index++) {
    await answerQuestion(index, index < 3);
    if (index < 3) await page.locator('#quiz-next').click();
  }
  await page.locator('#quiz-submit').click();
  await expect(page.locator('#quiz-result')).toContainText('3/4');
  expect(await page.evaluate(() => window.complexProgressMarks)).toEqual(['complex-analysis']);
});

test('320px 任务和控件先于画布且页面不横溢', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/math/uni/complex-analysis.html');
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    taskTop: document.querySelector('#task-complex-square').getBoundingClientRect().top,
    functionControlsTop: document.querySelector('#sec-learn .fn-switch').getBoundingClientRect().top,
    canvasTop: document.querySelector('#zCanvas').getBoundingClientRect().top,
    panelBeforeCanvas: Boolean(document.querySelector('#sec-learn .panel').compareDocumentPosition(document.querySelector('#zCanvas')) & Node.DOCUMENT_POSITION_FOLLOWING),
    targetHeight: document.querySelector('#task-complex-square button').getBoundingClientRect().height,
  }));
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.taskTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.functionControlsTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.panelBeforeCanvas).toBe(true);
  expect(metrics.targetHeight).toBeGreaterThanOrEqual(44);
  const concepts = page.locator('details.concept-explanation');
  await expect(concepts).not.toHaveAttribute('open', '');
});
