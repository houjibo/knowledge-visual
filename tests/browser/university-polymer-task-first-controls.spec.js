const {test, expect} = require('@playwright/test');

const url = '/chemistry/uni/polymer.html';

async function chooseMode(page, pattern) {
  await page.getByRole('group', {name: '高分子化学学习模式'})
    .getByRole('button', {name: pattern}).click();
}

test('five learning modes are native buttons with synchronized pressed state', async ({page}) => {
  await page.goto(url);
  const group = page.getByRole('group', {name: '高分子化学学习模式'});
  const modes = group.getByRole('button');
  await expect(modes).toHaveCount(5);
  await expect(modes.nth(0)).toHaveAttribute('aria-pressed', 'true');

  await modes.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(modes.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(modes.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#panel h3')).toContainText('逐步聚合');

  await modes.nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(modes.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#panel h3')).toContainText('分子量分布');
});

test('addition prediction can be corrected and its animation entry does not mark progress', async ({page}) => {
  await page.goto(url);
  const before = await page.evaluate(() => PageProgress.isDone('polymer'));
  const challenge = page.locator('#additionPrediction');
  await expect(challenge).toBeVisible();

  await page.getByRole('button', {name: '会产生小分子', exact: true}).click();
  await expect(page.locator('#additionPredictionFeedback')).toContainText('重复单元');
  await page.getByRole('button', {name: '不会产生小分子', exact: true}).click();
  await expect(page.locator('#additionPredictionFeedback')).toContainText('聚乙烯');
  expect(await page.evaluate(() => PageProgress.isDone('polymer'))).toBe(before);

  await page.getByRole('button', {name: /启动自由基动画/}).click();
  await expect.poll(() => page.evaluate(() => addInitiated)).toBe(true);
  expect(await page.evaluate(() => PageProgress.isDone('polymer'))).toBe(before);
});

test('long explanations remain closed until learners open them with the keyboard', async ({page}) => {
  await page.goto(url);
  for (const [mode, selector, phrase] of [
    [/加聚反应/, '#additionTheory', '链引发'],
    [/缩聚反应/, '#condensationTheory', 'Carothers 方程'],
    [/分子量分布/, '#mwdTheory', '数均分子量'],
    [/结构与性能/, '#structureTheory', '结晶 vs 非晶'],
  ]) {
    await chooseMode(page, mode);
    const details = page.locator(selector);
    await expect(details).toBeVisible();
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText(phrase);
  }
});

test('four sliders expose names and synchronized accessible values', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: /加聚反应/, selector: '#addSpeed', name: '反应速率', value: '4', valueText: '5 倍速', model: 'addSpeed', modelValue: 5},
    {mode: /缩聚反应/, selector: '#condP', name: '反应程度 p', value: '90', valueText: '91%', model: 'condExtent', modelValue: 0.91},
    {mode: /分子量分布/, selector: '#mwD', name: '多分散指数 Đ', value: '24', valueText: '2.5，无量纲', model: 'mwDispersity', modelValue: 2.5},
    {mode: /结构与性能/, selector: '#crystS', name: '结晶度 χc', value: '19', valueText: '20%', model: 'structCryst', modelValue: 0.2},
  ];
  for (const item of cases) {
    await chooseMode(page, item.mode);
    if (item.selector === '#condP') await page.locator('#condToggle').click();
    const slider = page.locator(item.selector);
    await expect(slider).toHaveAccessibleName(item.name);
    await slider.evaluate((element, value) => {
      element.value = value;
      element.dispatchEvent(new Event('input', {bubbles: true}));
    }, item.value);
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', item.valueText);
    expect(await page.evaluate(key => ({addSpeed, condExtent, mwDispersity, structCryst}[key]), item.model)).toBe(item.modelValue);
  }
});

test('quiz answers retain feedback until the learner advances and preserve the 5-of-8 threshold', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, /互动练习/);
  const group = page.getByRole('group', {name: /下列哪一种聚合方式/});
  const options = group.getByRole('button');
  await expect(options).toHaveCount(4);
  await options.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(group.locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.getByRole('status')).toContainText('自由基聚合是连锁聚合');
  await expect(page.getByRole('button', {name: '下一题', exact: true})).toBeVisible();
  expect(await page.evaluate(() => PageProgress.isDone('polymer'))).toBe(false);

  for (const answer of [0, 2, 2, 3, 1, 0, 0]) {
    await page.getByRole('button', {name: '下一题', exact: true}).click();
    await page.locator('#quizOptions button').nth(answer).click();
  }
  await page.getByRole('button', {name: '查看结果', exact: true}).click();
  await expect(page.locator('#quizResult')).toContainText('5 / 8');
  expect(await page.evaluate(() => PageProgress.isDone('polymer'))).toBe(true);
  await page.reload();
  expect(await page.evaluate(() => PageProgress.isDone('polymer'))).toBe(true);
});

test('320px and 390px keep the task and visible controls in bounds', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const modes = page.getByRole('group', {name: '高分子化学学习模式'}).getByRole('button');
    await expect(modes).toHaveCount(5);
    for (let index = 0; index < await modes.count(); index += 1) {
      expect(await modes.nth(index).evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    const challengeButtons = page.locator('#additionPrediction button:visible');
    await expect(challengeButtons).toHaveCount(3);
    for (let index = 0; index < await challengeButtons.count(); index += 1) {
      const rect = await challengeButtons.nth(index).evaluate(node => node.getBoundingClientRect());
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.bottom).toBeLessThanOrEqual(800);
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(width);
    }

    for (const mode of [/缩聚反应/, /分子量分布/, /结构与性能/, /互动练习/]) {
      await chooseMode(page, mode);
      const controls = page.locator('#panel button:visible, #panel input:visible');
      for (let index = 0; index < await controls.count(); index += 1) {
        const rect = await controls.nth(index).evaluate(node => node.getBoundingClientRect());
        expect(rect.left).toBeGreaterThanOrEqual(0);
        expect(rect.right).toBeLessThanOrEqual(width);
        expect(rect.height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
});
