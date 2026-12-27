const {test, expect} = require('@playwright/test');

const url = '/math/uni/pde.html';

async function chooseTab(page, mode) {
  await page.locator(`.tab[data-mode="${mode}"]`).click();
}

async function setRange(page, selector, value) {
  await page.locator(selector).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function answerCurrentQuestion(page, answerIndex) {
  const quiz = page.getByRole('tabpanel');
  await quiz.getByRole('group', {name: /第 \d+ 题选项/})
    .getByRole('button').nth(answerIndex).click();
}

test('five PDE modes expose tab semantics, roving focus, and one active panel', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '偏微分方程学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-concept');
  await expect(panel.getByRole('heading', {name: /PDE/})).toBeVisible();

  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveCount(1);
  await expect(panel.getByRole('heading', {name: /热方程/})).toBeVisible();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(panel.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('heat, wave, and Laplace experiments use named native controls with state', async ({page}) => {
  await page.goto(url);
  expect(await page.evaluate(() => PageProgress.isDone('pde'))).toBe(false);

  await chooseTab(page, 'heat');
  let group = page.getByRole('group', {name: '热方程初始形状'});
  let buttons = group.getByRole('button');
  await expect(buttons).toHaveCount(3);
  await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await buttons.nth(1).click();
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => heatInit)).toBe('gauss');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /高斯脉冲初始形状/);
  const timeBefore = await page.evaluate(() => t);
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => t)).toBeGreaterThan(timeBefore);

  await chooseTab(page, 'wave');
  group = page.getByRole('group', {name: '波动方程初始形状'});
  buttons = group.getByRole('button');
  await expect(buttons).toHaveCount(3);
  await buttons.nth(2).focus();
  await page.keyboard.press('Space');
  await expect(buttons.nth(2)).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => waveInit)).toBe('sin');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /正弦驻波初始形状/);

  await chooseTab(page, 'laplace');
  group = page.getByRole('group', {name: '拉普拉斯边界条件'});
  buttons = group.getByRole('button');
  await expect(buttons).toHaveCount(3);
  await buttons.nth(1).click();
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => bcMode)).toBe('corner');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /左右加热/);
  await chooseTab(page, 'heat');
  await expect(page.getByRole('group', {name: '热方程初始形状'}).getByRole('button').nth(1))
    .toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => PageProgress.isDone('pde'))).toBe(false);
});

test('each equation mode leads with one task and keeps its theory closed until requested', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: 'concept', detail: '#conceptTheory', phrase: 'A uₓₓ + 2B uₓᵧ + C uᵧᵧ'},
    {mode: 'heat', detail: '#heatTheory', phrase: '傅里叶 1822'},
    {mode: 'wave', detail: '#waveTheory', phrase: '达朗贝尔解'},
    {mode: 'laplace', detail: '#laplaceTheory', phrase: '泊松方程'},
  ];

  for (const item of cases) {
    await chooseTab(page, item.mode);
    const panel = page.getByRole('tabpanel');
    const task = panel.locator('.mode-task-hint');
    const detail = panel.locator(item.detail);
    await expect(task).toBeVisible();
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('open', '');
    await detail.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(detail).toHaveAttribute('open', '');
    await expect(detail).toContainText(item.phrase);
  }
});

test('diffusion and wave-speed sliders expose accessible names and synchronized values', async ({page}) => {
  await page.goto(url);
  await chooseTab(page, 'heat');
  const alpha = page.getByRole('slider', {name: '扩散系数 α'});
  await expect(alpha).toHaveAttribute('aria-valuetext', '0.18');
  await setRange(page, '#alphaSlider', '0.25');
  await expect(alpha).toHaveAttribute('aria-valuetext', '0.25');
  await expect(page.locator('#alphaVal')).toHaveText('0.25');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /热方程.*0\.25/);

  await chooseTab(page, 'wave');
  const speed = page.getByRole('slider', {name: '波速 c'});
  await expect(speed).toHaveAttribute('aria-valuetext', '0.50');
  await speed.focus();
  await page.keyboard.press('ArrowRight');
  await expect(speed).toHaveAttribute('aria-valuetext', '0.55');
  await expect(page.locator('#cVal')).toHaveText('0.55');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /波动方程.*0\.55/);
  await chooseTab(page, 'heat');
  await expect(page.locator('#alphaSlider')).toHaveValue('0.25');
  await expect(page.locator('#alphaVal')).toHaveText('0.25');
});

test('quiz feedback stays put and each choice is a native button', async ({page}) => {
  await page.goto(url);
  await chooseTab(page, 'quiz');
  const quiz = page.getByRole('tabpanel');
  const options = quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button');
  await expect(options).toHaveCount(4);
  await options.nth(1).click();
  await expect(quiz.getByRole('status')).toContainText('正确');
  await expect(quiz.getByRole('button', {name: '下一题', exact: true})).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(quiz.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();
  await quiz.getByRole('button', {name: '下一题', exact: true}).click();
  await expect(quiz.getByRole('heading', {name: /第 2 \/ 8 题/})).toBeVisible();
});

test('PDE completion waits for all eight answers and an explicit result', async ({page}) => {
  await page.goto(url);
  await chooseTab(page, 'quiz');
  const correct = [1, 2, 1, 2, 1, 1, 1, 1];
  const quiz = page.getByRole('tabpanel');

  for (let index = 0; index < 5; index += 1) {
    await answerCurrentQuestion(page, correct[index]);
    if (index < 7) await quiz.getByRole('button', {name: '下一题', exact: true}).click();
  }
  expect(await page.evaluate(() => PageProgress.isDone('pde'))).toBe(false);

  for (let index = 5; index < 8; index += 1) {
    await answerCurrentQuestion(page, 0);
    if (index < 7) await quiz.getByRole('button', {name: '下一题', exact: true}).click();
  }
  await quiz.getByRole('button', {name: '查看结果', exact: true}).click();
  await expect(quiz.locator('#quizResult')).toContainText('5 / 8');
  await expect(quiz.locator('#quizResult')).toContainText('通过');
  expect(await page.evaluate(() => PageProgress.isDone('pde'))).toBe(true);
});

test('four correct answers are below the completion threshold', async ({page}) => {
  await page.goto(url);
  await chooseTab(page, 'quiz');
  const correct = [1, 2, 1, 2];
  const quiz = page.getByRole('tabpanel');

  for (let index = 0; index < correct.length; index += 1) {
    await answerCurrentQuestion(page, correct[index]);
    await quiz.getByRole('button', {name: '下一题', exact: true}).click();
  }
  for (let index = correct.length; index < 8; index += 1) {
    await answerCurrentQuestion(page, 0);
    if (index < 7) await quiz.getByRole('button', {name: '下一题', exact: true}).click();
  }
  await quiz.getByRole('button', {name: '查看结果', exact: true}).click();
  await expect(quiz.locator('#quizResult')).toContainText('4 / 8');
  await expect(quiz.locator('#quizResult')).toContainText('还差一点');
  expect(await page.evaluate(() => PageProgress.isDone('pde'))).toBe(false);
});

test('320px and 390px put the equation task before the canvas without overflow', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '偏微分方程学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#mainCanvas');
    await expect(tabs).toHaveCount(5);
    for (let index = 0; index < await tabs.count(); index += 1) {
      expect(await tabs.nth(index).evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    expect(await panel.evaluate(node => node.getBoundingClientRect().top))
      .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));

    await chooseTab(page, 'heat');
    await expect(page.locator('.mode-task-hint')).toBeVisible();
    const slider = page.locator('#alphaSlider');
    await expect(slider).toBeVisible();
    const rect = await slider.evaluate(node => node.getBoundingClientRect());
    expect(rect.height).toBeGreaterThanOrEqual(44);
    expect(rect.bottom).toBeLessThanOrEqual(800);

    for (const control of await page.locator('.mode-btn:visible').all()) {
      expect(await control.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await chooseTab(page, 'quiz');
    const option = page.getByRole('button', {name: /抛物型/}).first();
    await expect(option).toBeVisible();
    const optionRect = await option.evaluate(node => node.getBoundingClientRect());
    expect(optionRect.height).toBeGreaterThanOrEqual(44);
    expect(optionRect.left).toBeGreaterThanOrEqual(0);
    expect(optionRect.right).toBeLessThanOrEqual(width);
  }
});
