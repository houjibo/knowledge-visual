const {test, expect} = require('@playwright/test');

const url = '/math/uni/multivariable.html';

async function chooseMode(page, mode) {
  await page.locator(`.tab[data-tab="${mode}"]`).click();
}

async function setRange(page, id, value) {
  await page.locator(`#${id}`).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function answerCorrect(page, index) {
  await page.getByRole('tabpanel').getByRole('group', {name: `第 ${index + 1} 题选项`})
    .locator('button[data-correct="true"]').click();
}

test('five multivariable modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '多元函数学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-surface');
  await expect(panel.getByRole('img', {name: /抛物面曲面/})).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-partial');
  await expect(panel.getByRole('heading', {name: /偏导数/})).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('four function-choice groups are native buttons and retain their selected functions', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: 'surface', group: '三维曲面函数', selected: 1},
    {mode: 'partial', group: '偏导函数', selected: 2},
    {mode: 'total', group: '全微分函数', selected: 2},
    {mode: 'contour', group: '等高线函数', selected: 2},
  ];
  for (const item of cases) {
    await chooseMode(page, item.mode);
    const choices = page.getByRole('group', {name: item.group}).getByRole('button');
    await expect(choices).toHaveCount(item.mode === 'surface' ? 4 : 3);
    await choices.nth(item.selected).click();
    await expect(choices.nth(item.selected)).toHaveAttribute('aria-pressed', 'true');
  }
  await chooseMode(page, 'surface');
  await expect(page.getByRole('group', {name: '三维曲面函数'}).getByRole('button').nth(1))
    .toHaveAttribute('aria-pressed', 'true');
});

test('each exploration starts with a short task and keeps explanation closed until requested', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: 'surface', selector: '#surfaceTheory', phrase: '抛物面'},
    {mode: 'partial', selector: '#partialTheory', phrase: '偏导数'},
    {mode: 'total', selector: '#totalTheory', phrase: '全微分'},
    {mode: 'contour', selector: '#contourTheory', phrase: '等高线'},
  ];
  for (const item of cases) {
    await chooseMode(page, item.mode);
    const panel = page.getByRole('tabpanel');
    await expect(panel.locator('.mode-task-hint')).toBeVisible();
    const theory = panel.locator(item.selector);
    await expect(theory).toBeVisible();
    await expect(theory).not.toHaveAttribute('open', '');
    await theory.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(theory).toHaveAttribute('open', '');
    await expect(theory).toContainText(item.phrase);
  }
});

test('sliders have labels, synchronized unit values, and stable model state', async ({page}) => {
  await page.goto(url);
  const sliderAudit = await page.locator('input[type="range"]').evaluateAll(elements => elements.map(element => ({
    id: element.id,
    labelCount: element.labels.length,
    valueText: element.getAttribute('aria-valuetext'),
  })));
  expect(sliderAudit).toHaveLength(13);
  expect(sliderAudit.every(item => item.labelCount > 0 && item.valueText)).toBe(true);
  let slider = page.getByRole('slider', {name: '旋转角度 θ'});
  await setRange(page, 'sTheta', 60);
  await expect(page.locator('#vTheta')).toHaveText('60°');
  await expect(slider).toHaveAttribute('aria-valuetext', '60 度');
  await expect(page.locator('#cvSurface')).toHaveAttribute('aria-label', /方位角 60 度/);

  await chooseMode(page, 'partial');
  slider = page.getByRole('slider', {name: 'x₀'});
  await setRange(page, 'pX', 120);
  await expect(page.locator('#vpX')).toHaveText('1.20');
  await expect(slider).toHaveAttribute('aria-valuetext', 'x 坐标 1.20');
  await expect(page.locator('#cvPartial')).toHaveAttribute('aria-label', /1\.20/);

  await chooseMode(page, 'total');
  slider = page.getByRole('slider', {name: 'Δx'});
  await setRange(page, 'tDx', 50);
  await expect(page.locator('#vtDx')).toHaveText('0.50');
  await expect(slider).toHaveAttribute('aria-valuetext', 'x 方向增量 0.50');
  await expect(page.locator('#cvTotal')).toHaveAttribute('aria-label', /0\.50/);

  await chooseMode(page, 'contour');
  slider = page.getByRole('slider', {name: '等高线数'});
  await setRange(page, 'cLevels', 20);
  await expect(page.locator('#vcLevels')).toHaveText('20');
  await expect(slider).toHaveAttribute('aria-valuetext', '20 条等高线');
  await expect(page.locator('#cvContour')).toHaveAttribute('aria-label', /20 条等高线/);
  await chooseMode(page, 'surface');
  await expect(page.locator('#sTheta')).toHaveValue('60');
});

test('eight quiz questions use buttons, announce feedback, and preserve first answers', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'quiz');
  const quiz = page.getByRole('tabpanel');
  await expect(quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button')).toHaveCount(4);
  await answerCorrect(page, 0);
  const firstQuestion = quiz.locator('.quiz').first();
  await expect(firstQuestion.locator('.quiz-feedback')).toHaveAttribute('role', 'status');
  await expect(firstQuestion.locator('.quiz-feedback')).toContainText('正确');
  for (const option of await quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button').all()) {
    await expect(option).toBeDisabled();
  }
  await expect(quiz.locator('#quizScore')).toContainText('已答 1/8');

  await answerCorrect(page, 1);
  await chooseMode(page, 'surface');
  await chooseMode(page, 'quiz');
  await expect(quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first()).toBeDisabled();
  await expect(quiz.locator('#quizScore')).toContainText('已答 2/8');
  await quiz.getByRole('button', {name: '重新答题'}).click();
  await expect(quiz.locator('#quizScore')).toContainText('已答 0/8');
  await expect(quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first()).toBeEnabled();
});

test('completion requires six correct distinct answers and all eight questions answered', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'quiz');
  const done = () => page.evaluate(() => PageProgress.isDone('multivariable'));
  expect(await done()).toBe(false);
  await answerCorrect(page, 0);
  await answerCorrect(page, 1);
  await chooseMode(page, 'surface');
  await chooseMode(page, 'quiz');
  await expect(page.locator('#quizScore')).toContainText('已答 2/8');
  for (let index = 2; index < 6; index++) await answerCorrect(page, index);
  expect(await done()).toBe(false);
  for (let index = 6; index < 8; index++) {
    const group = page.getByRole('group', {name: `第 ${index + 1} 题选项`});
    await group.getByRole('button').first().click();
  }
  expect(await done()).toBe(true);
  await page.reload();
  expect(await done()).toBe(true);
});

test('320px and 390px show the panel before the canvas with touch-sized controls', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '多元函数学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#cvSurface');
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    expect(await panel.evaluate(node => node.getBoundingClientRect().top))
      .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
    const slider = page.locator('#sTheta');
    expect(await slider.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    await chooseMode(page, 'quiz');
    const answer = page.locator('.quiz-opt').first();
    expect(await answer.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
