const {test, expect} = require('@playwright/test');

const url = '/math/uni/game-theory.html';

async function chooseTab(page, pattern) {
  await page.getByRole('tablist', {name: '博弈论学习模式'}).getByRole('tab', {name: pattern}).click();
}

async function setRange(page, selector, value) {
  await page.locator(selector).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function answerQuiz(page, answers) {
  const quiz = page.getByRole('tabpanel');
  for (let index = 0; index < answers.length; index += 1) {
    await quiz.getByRole('group', {name: /第 \d+ 题的选项/}).getByRole('button').nth(answers[index]).click();
    if (index < answers.length - 1) {
      await quiz.getByRole('button', {name: '下一题', exact: true}).click();
    }
  }
  await quiz.getByRole('button', {name: '查看结果', exact: true}).click();
}

test('five modes expose tab semantics, roving focus, and the matching panel', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tablist = page.getByRole('tablist', {name: '博弈论学习模式'});
  const tabs = tablist.getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-zero');
  await expect(panel.getByRole('heading', {name: /零和博弈/})).toBeVisible();

  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /纳什均衡/})).toBeVisible();
  await tabs.nth(2).focus();
  await page.keyboard.press('Space');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(panel.getByRole('heading', {name: /囚徒困境/})).toBeVisible();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(panel.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('the four exploration modes lead with a task and keep full theory expandable', async ({page}) => {
  await page.goto(url);
  const cases = [
    {tab: /零和博弈/, detail: '#zeroTheory', phrase: '冯·诺依曼'},
    {tab: /纳什均衡/, detail: '#nashTheory', phrase: 'Brouwer'},
    {tab: /囚徒困境/, detail: '#prisonerTheory', phrase: 'Axelrod'},
    {tab: /混合策略/, detail: '#mixedTheory', phrase: '剥削策略'},
  ];

  for (const item of cases) {
    await chooseTab(page, item.tab);
    const task = page.getByRole('tabpanel').locator('.mode-task-hint');
    const detail = page.locator(item.detail);
    await expect(task).toBeVisible();
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('open', '');
    await detail.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(detail).toHaveAttribute('open', '');
    await expect(detail).toContainText(item.phrase);
  }
});

test('probability controls have names and preserve the zero-sum and Nash equilibrium values', async ({page}) => {
  await page.goto(url);
  const zeroP = page.getByRole('slider', {name: 'A 选策略 1 概率 p'});
  const zeroQ = page.getByRole('slider', {name: 'B 选策略 1 概率 q'});
  await expect(zeroP).toHaveAttribute('aria-valuetext', '0.50');
  await zeroP.focus();
  await page.keyboard.press('ArrowRight');
  await expect(zeroP).toHaveAttribute('aria-valuetext', '0.51');
  await setRange(page, '#zp', 50);
  await setRange(page, '#zq', 60);
  await expect(page.locator('#zE')).toHaveText('+1.000');
  await expect(zeroQ).toHaveAttribute('aria-valuetext', '0.60');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /A 的 p 为 0\.50.*B 的 q 为 0\.60/);

  await chooseTab(page, /纳什均衡/);
  const nashP = page.getByRole('slider', {name: 'A 选拳击概率 p'});
  const nashQ = page.getByRole('slider', {name: 'B 选拳击概率 q'});
  await expect(nashP).toHaveAccessibleName('A 选拳击概率 p');
  await expect(nashQ).toHaveAccessibleName('B 选拳击概率 q');
  await setRange(page, '#np', 67);
  await setRange(page, '#nq', 33);
  await expect(page.locator('#nEA')).toHaveText('0.663');
  await expect(page.locator('#nEB')).toHaveText('0.663');
  await expect(nashP).toHaveAttribute('aria-valuetext', '0.67');
  await expect(nashQ).toHaveAttribute('aria-valuetext', '0.33');
  await chooseTab(page, /零和博弈/);
  await expect(page.locator('#zq')).toHaveValue('60');
  await expect(page.locator('#zqVal')).toHaveText('0.60');
});

test('automatic best-response displays its running state and can be stopped by keyboard', async ({page}) => {
  await page.goto(url);
  const zeroAuto = page.locator('#zAuto');
  await zeroAuto.focus();
  await page.keyboard.press('Enter');
  await expect(zeroAuto).toHaveAttribute('aria-pressed', 'true');
  await expect(zeroAuto).toContainText('暂停');
  await page.keyboard.press('Enter');
  await expect(zeroAuto).toHaveAttribute('aria-pressed', 'false');
  await chooseTab(page, /纳什均衡/);
  const nashAuto = page.locator('#nAuto');
  await nashAuto.click();
  await expect(nashAuto).toHaveAttribute('aria-pressed', 'true');
  await chooseTab(page, /囚徒困境/);
  await expect(nashAuto).toBeHidden();
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /重复囚徒困境/);
});

test('prisoner strategies and mixed-strategy rounds remain playable and resettable', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await chooseTab(page, /囚徒困境/);
  const prisoner = page.getByRole('tabpanel');
  const strategyA = prisoner.getByLabel('A 策略');
  const strategyB = prisoner.getByLabel('B 策略');
  await expect(strategyA).toBeVisible();
  await strategyA.selectOption('alwaysC');
  await strategyB.selectOption('alwaysD');
  await prisoner.getByRole('button', {name: /运行 20 轮/}).click();
  await expect.poll(() => page.evaluate(() => prisoner.rounds.length), {timeout: 9000}).toBe(20);
  await expect(prisoner.locator('#pSA')).toHaveText('0');
  await expect(prisoner.locator('#pSB')).toHaveText('100');
  await expect(prisoner.getByRole('button', {name: '▶ 再跑 20 轮'})).toBeEnabled();

  await chooseTab(page, /囚徒困境/);
  await page.getByRole('tabpanel').getByRole('button', {name: '▶ 运行 20 轮'}).click();
  await expect.poll(() => page.evaluate(() => prisoner.rounds.length)).toBe(1);
  await chooseTab(page, /混合策略/);
  const stoppedAfterRound = await page.evaluate(() => prisoner.rounds.length);
  await page.waitForTimeout(350);
  expect(await page.evaluate(() => prisoner.rounds.length)).toBe(stoppedAfterRound);

  const mixed = page.getByRole('tabpanel');
  for (const name of ['✊ 石头', '✋ 布', '✌️ 剪刀', '✊ 石头', '✋ 布']) {
    await mixed.getByRole('button', {name, exact: true}).click();
  }
  await expect(mixed.locator('#mT')).toHaveText('5');
  await expect(mixed.getByRole('status')).toContainText('第 5 手');
  await expect(mixed.locator('#mBias')).not.toHaveText('0');
  await mixed.getByRole('button', {name: /重来/}).click();
  await expect(mixed.locator('#mT')).toHaveText('0');
  expect(await page.evaluate(() => PageProgress.isDone('game-theory'))).toBe(false);
  expect(errors).toEqual([]);
});

test('quiz feedback waits for explicit navigation and only six of eight records completion', async ({page}) => {
  await page.goto(url);
  await chooseTab(page, /互动练习/);
  const quiz = page.getByRole('tabpanel');
  await quiz.getByRole('group', {name: '第 1 题的选项'}).getByRole('button').nth(1).click();
  await expect(quiz.getByRole('status')).toContainText('零和');
  await expect(quiz.getByRole('button', {name: '下一题', exact: true})).toBeVisible();
  await page.waitForTimeout(2000);
  await expect(quiz.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();
  await quiz.getByRole('button', {name: '下一题', exact: true}).click();

  await answerQuiz(page, [1, 1, 1, 0, 1, 2, 0]);
  await expect(quiz.locator('#quizResult')).toContainText('5 / 8');
  expect(await page.evaluate(() => PageProgress.isDone('game-theory'))).toBe(false);

  await quiz.getByRole('button', {name: /再测一次/}).click();
  await answerQuiz(page, [0, 1, 1, 1, 0, 1, 0, 1]);
  await expect(quiz.locator('#quizResult')).toContainText('6 / 8');
  expect(await page.evaluate(() => PageProgress.isDone('game-theory'))).toBe(true);
});

test('320px and 390px keep the task first and controls reachable at touch size', async ({page}, testInfo) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '博弈论学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#mainCanvas');
    await expect(tabs).toHaveCount(5);
    for (let index = 0; index < await tabs.count(); index += 1) {
      expect(await tabs.nth(index).evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    expect(await panel.evaluate(node => node.getBoundingClientRect().top))
      .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
    const firstControl = page.locator('#zp');
    await expect(firstControl).toBeVisible();
    expect((await firstControl.boundingBox()).y).toBeLessThan(800);

    for (const [mode, selector] of [
      [/零和博弈/, '#zp'],
      [/纳什均衡/, '#np'],
      [/囚徒困境/, '#pRun'],
      [/囚徒困境/, '#stratA'],
      [/混合策略/, '#mRock'],
      [/互动练习/, '.quiz-opt'],
    ]) {
      await chooseTab(page, mode);
      const control = page.locator(selector).first();
      await expect(control).toBeVisible();
      const rect = await control.evaluate(node => node.getBoundingClientRect());
      expect(rect.height).toBeGreaterThanOrEqual(44);
      expect(rect.left).toBeGreaterThanOrEqual(0);
      expect(rect.right).toBeLessThanOrEqual(width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  }
  expect(testInfo.project.name).toMatch(/desktop|mobile/);
});
