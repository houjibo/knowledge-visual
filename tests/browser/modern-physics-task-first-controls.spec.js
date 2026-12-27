const {test, expect} = require('@playwright/test');

const url = '/physics/high/modern-physics.html';

async function chooseMode(page, mode) {
  await page.locator(`.tab[data-mode="${mode}"]`).click();
}

async function setRange(page, selector, value) {
  await page.locator(selector).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function answerCorrect(page, index) {
  const quiz = page.getByRole('tabpanel');
  await quiz.getByRole('group', {name: `第 ${index + 1} 题选项`})
    .locator('button[data-correct="true"]').click();
}

test('five modern-physics modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '近代物理学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-photoelectric');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /波粒二象性/})).toBeVisible();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('wave-particle and nuclear choices are named buttons and retain state', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'waveparticle');
  let group = page.getByRole('group', {name: '波粒二象性实验模式'});
  let choices = group.getByRole('button');
  await expect(choices).toHaveCount(3);
  await expect(choices.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await choices.nth(2).click();
  await expect(choices.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#canvas')).toHaveAttribute('aria-label', /粒子性/);
  expect(await page.evaluate(() => state.waveparticle.mode)).toBe('particle');

  await chooseMode(page, 'nuclear');
  group = page.getByRole('group', {name: '核反应类型'});
  choices = group.getByRole('button');
  await expect(choices).toHaveCount(4);
  await choices.nth(3).click();
  await expect(choices.nth(3)).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => state.nuclear.reaction)).toBe('fusion');
  await chooseMode(page, 'photoelectric');
  await chooseMode(page, 'nuclear');
  await expect(page.getByRole('group', {name: '核反应类型'}).getByRole('button').nth(3))
    .toHaveAttribute('aria-pressed', 'true');
});

test('each learning mode leads with a task and keeps theory collapsed until requested', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: 'photoelectric', selector: '#photoelectricTheory', phrase: '光电效应特点'},
    {mode: 'waveparticle', selector: '#waveparticleTheory', phrase: '德布罗意关系'},
    {mode: 'energy', selector: '#energyTheory', phrase: '玻尔原子模型'},
    {mode: 'nuclear', selector: '#nuclearTheory', phrase: '质量亏损'},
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

test('photoelectric, wavelength, and energy sliders expose names and preserve synchronized values', async ({page}) => {
  await page.goto(url);
  let slider = page.getByRole('slider', {name: /频率 ν/});
  await expect(slider).toBeVisible();
  await setRange(page, '#freq', '7');
  await expect(page.locator('#freqValue')).toHaveText('7.0×10¹⁴ Hz');
  await expect(slider).toHaveAttribute('aria-valuetext', '7.0 × 10¹⁴ 赫兹');
  await expect(page.locator('#photonEnergy')).toContainText('2.90 eV');

  await setRange(page, '#intensity', '80');
  await expect(page.getByRole('slider', {name: '光强'})).toHaveAttribute('aria-valuetext', '80%');
  await setRange(page, '#work', '5');
  await expect(page.getByRole('slider', {name: /逸出功/})).toHaveAttribute('aria-valuetext', '5.0 电子伏特');

  await chooseMode(page, 'waveparticle');
  slider = page.getByRole('slider', {name: /波长 λ/});
  await setRange(page, '#wavelength', '600');
  await expect(page.locator('#wavelengthValue')).toHaveText('600 nm');
  await expect(slider).toHaveAttribute('aria-valuetext', '600 纳米');

  await chooseMode(page, 'energy');
  await setRange(page, '#level', '2');
  await setRange(page, '#target', '4');
  await expect(page.getByRole('slider', {name: '当前能级 n'})).toHaveAttribute('aria-valuetext', 'n = 2');
  await expect(page.getByRole('slider', {name: '目标能级 n'})).toHaveAttribute('aria-valuetext', 'n = 4');
  await chooseMode(page, 'photoelectric');
  await expect(page.locator('#freq')).toHaveValue('7');
  await expect(page.locator('#intensity')).toHaveValue('80');
  await expect(page.locator('#work')).toHaveValue('5');
});

test('quiz choices are native controls with announced feedback and stable first answers', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'quiz');
  const quiz = page.getByRole('tabpanel');
  const first = quiz.getByRole('group', {name: '第 1 题选项'});
  const firstQuestion = quiz.locator('.quiz').first();
  const correct = first.getByRole('button', {name: 'C. 光频率'});
  await expect(first.getByRole('button')).toHaveCount(4);
  await correct.click();
  await expect(firstQuestion.locator('.quiz-fb')).toHaveAttribute('role', 'status');
  await expect(firstQuestion.locator('.quiz-fb')).toContainText('正确');
  for (const option of await first.getByRole('button').all()) {
    await expect(option).toBeDisabled();
  }
  await expect(quiz.locator('#quizProgress')).toContainText('1 / 4');
});

test('answering the same question after a mode switch does not inflate the 3-of-4 threshold', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'quiz');
  const done = () => page.evaluate(() => PageProgress.isDone('modern-physics'));
  expect(await done()).toBe(false);
  await answerCorrect(page, 0);
  await answerCorrect(page, 1);
  expect(await done()).toBe(false);

  await chooseMode(page, 'energy');
  await chooseMode(page, 'quiz');
  const quiz = page.getByRole('tabpanel');
  await expect(quiz.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first()).toBeDisabled();
  await expect(quiz.locator('#quizProgress')).toContainText('2 / 4');
  await answerCorrect(page, 2);
  expect(await done()).toBe(true);
  await page.reload();
  expect(await done()).toBe(true);
});

test('320px and 390px put the task panel before the canvas and keep controls touch-sized', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '近代物理学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#canvas');
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    await chooseMode(page, 'photoelectric');
    await expect(panel.locator('.mode-task-hint')).toBeVisible();
    expect(await panel.evaluate(node => node.getBoundingClientRect().top))
      .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
    const slider = page.locator('#freq');
    expect(await slider.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await slider.evaluate(node => node.getBoundingClientRect().bottom)).toBeLessThan(800);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

    await chooseMode(page, 'quiz');
    const answer = page.locator('.quiz-opt[data-correct="true"]').first();
    const answerRect = await answer.evaluate(node => node.getBoundingClientRect());
    expect(answerRect.height).toBeGreaterThanOrEqual(44);
    expect(answerRect.left).toBeGreaterThanOrEqual(0);
    expect(answerRect.right).toBeLessThanOrEqual(width);
  }
});
