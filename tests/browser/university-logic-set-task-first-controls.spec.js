const {test, expect} = require('@playwright/test');

const url = '/math/uni/logic-set.html';

async function chooseMode(page, mode) {
  await page.getByRole('tab', {name: new RegExp(mode, 'i')}).click();
}

async function setRange(page, id, value) {
  await page.locator(`#${id}`).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', {bubbles: true}));
  }, value);
}

async function answer(page, index, correct) {
  const group = page.getByRole('group', {name: `第 ${index + 1} 题选项`});
  const correctIndex = [1, 1, 1, 2, 0, 3, 1, 2][index];
  const selectedIndex = correct ? correctIndex : (correctIndex + 1) % 4;
  await group.locator(`button[data-i="${selectedIndex}"]`).click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toBeVisible();
  await page.getByRole('button', {name: index === 7 ? '查看结果' : '下一题'}).click();
}

test('five logic-and-sets modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '集合与逻辑学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-set');
  await expect(page.getByRole('img', {name: /集合/})).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-logic');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('four exploration modes start with a task and collapsed explanations', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: '集合运算', selector: '#setTheory', phrase: '德摩根'},
    {mode: '命题逻辑', selector: '#logicTheory', phrase: '联结词'},
    {mode: '映射', selector: '#mapTheory', phrase: '单射'},
    {mode: '充分必要', selector: '#propTheory', phrase: '必要'},
  ];
  for (const item of cases) {
    await chooseMode(page, item.mode);
    const panel = page.getByRole('tabpanel');
    await expect(panel.locator('.task-hint')).toBeVisible();
    const theory = panel.locator(item.selector);
    await expect(theory).toBeVisible();
    await expect(theory).not.toHaveAttribute('open', '');
    await theory.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(theory).toHaveAttribute('open', '');
    await expect(theory).toContainText(item.phrase);
  }
});

test('set sliders expose labels, valid overlap, active operations and a matching summary', async ({page}) => {
  await page.goto(url);
  const sliders = await page.locator('input[type="range"]').evaluateAll(elements => elements.map(element => ({
    id: element.id,
    labelCount: element.labels.length,
    valueText: element.getAttribute('aria-valuetext'),
  })));
  expect(sliders.map(item => item.id)).toEqual(['sA', 'sB', 'sAB']);
  expect(sliders.every(item => item.labelCount > 0 && item.valueText)).toBe(true);
  await expect(page.getByRole('slider', {name: 'A 元素数'})).toHaveAttribute('aria-valuetext', 'A 元素数 5');
  await expect(page.getByRole('slider', {name: 'B 元素数'})).toHaveAttribute('aria-valuetext', 'B 元素数 4');
  await expect(page.getByRole('slider', {name: '交集元素数'})).toHaveAttribute('aria-valuetext', '交集元素数 2');

  await setRange(page, 'sA', 8);
  await setRange(page, 'sB', 3);
  await setRange(page, 'sAB', 9);
  await expect(page.locator('#sAB')).toHaveAttribute('max', '3');
  await expect(page.locator('#sAB')).toHaveValue('3');
  await expect(page.locator('#vA')).toHaveText('8');
  await expect(page.locator('#vB')).toHaveText('3');
  await expect(page.locator('#vAB')).toHaveText('3');

  const union = page.getByRole('button', {name: /A ∪ B 并/});
  await expect(union).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', {name: /A − B 差/}).click();
  await expect(page.getByRole('button', {name: /A − B 差/})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eqn')).toContainText('8−3 = 5');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /A−B.*5/);

  const operations = [
    {name: /A ∪ B 并/, result: '8+3−3 = 8', summary: /并集，结果 8/},
    {name: /A ∩ B 交/, result: '|A∩B| = 3', summary: /交集，结果 3/},
    {name: /A − B 差/, result: '8−3 = 5', summary: /差集 A−B，结果 5/},
    {name: /A △ B 对称差/, result: '−2|A∩B| = 5', summary: /对称差，结果 5/},
    {name: /Aᶜ 补/, result: '15−8 = 7', summary: /补集 Aᶜ，结果 7/},
  ];
  for (const operation of operations) {
    const control = page.getByRole('button', {name: operation.name});
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#eqn')).toContainText(operation.result);
    await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', operation.summary);
  }
});

test('logic, mapping and condition choices update their state and canvas summary', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '命题逻辑');
  await expect(page.locator('#btnP')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#btnP').click();
  await expect(page.locator('#btnP')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#truth')).toContainText('P→Q');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /P 假/);

  await chooseMode(page, '映射');
  const surjective = page.getByRole('button', {name: '满射'});
  await surjective.click();
  await expect(surjective).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#mapEq')).toContainText('满射 ✓');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /满射/);

  await chooseMode(page, '充分必要');
  const iff = page.getByRole('button', {name: /P⇔Q/});
  await iff.click();
  await expect(iff).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#propEq')).toContainText('完全重合');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /充要/);
});

test('each exploration retains its settings when the learner returns', async ({page}) => {
  await page.goto(url);
  await setRange(page, 'sA', 8);
  await setRange(page, 'sB', 3);
  await page.getByRole('button', {name: /A − B 差/}).click();
  await chooseMode(page, '命题逻辑');
  await page.locator('#btnP').click();
  await chooseMode(page, '映射');
  await page.getByRole('button', {name: '满射'}).click();
  await chooseMode(page, '充分必要');
  await page.getByRole('button', {name: /P⇔Q/}).click();

  await chooseMode(page, '集合运算');
  await expect(page.locator('#sA')).toHaveValue('8');
  await expect(page.locator('#sB')).toHaveValue('3');
  await expect(page.locator('#sAB')).toHaveValue('2');
  await expect(page.getByRole('button', {name: /A − B 差/})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#eqn')).toContainText('8−2 = 6');
  await chooseMode(page, '命题逻辑');
  await expect(page.locator('#btnP')).toHaveAttribute('aria-pressed', 'false');
  await chooseMode(page, '映射');
  await expect(page.getByRole('button', {name: '满射'})).toHaveAttribute('aria-pressed', 'true');
  await chooseMode(page, '充分必要');
  await expect(page.getByRole('button', {name: /P⇔Q/})).toHaveAttribute('aria-pressed', 'true');
});

test('quiz keeps the first answer and feedback and waits for explicit navigation', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '互动练习');
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button')).toHaveCount(4);
  const group = panel.getByRole('group', {name: '第 1 题选项'});
  const first = group.locator('button[data-i="1"]');
  await first.click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('✓');
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  for (const option of await group.getByRole('button').all()) await expect(option).toBeDisabled();

  await chooseMode(page, '集合运算');
  await page.waitForTimeout(1900);
  await expect(page.getByRole('tabpanel').getByRole('heading', {name: /集合运算/})).toBeVisible();
  await chooseMode(page, '互动练习');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('✓');
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  await panel.getByRole('button', {name: '下一题'}).click();
  await expect(panel.getByRole('heading', {name: /第 2 \/ 8 题/})).toBeVisible();
  await panel.getByRole('button', {name: '重新答题'}).click();
  await expect(panel.locator('#quizScore')).toContainText('已答 0/8');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first()).toBeEnabled();
});

test('completion requires eight distinct answers and at least six correct', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '互动练习');
  const done = () => page.evaluate(() => PageProgress.isDone('logic-set'));
  expect(await done()).toBe(false);
  for (let index = 0; index < 8; index++) await answer(page, index, index < 5);
  expect(await done()).toBe(false);

  await page.getByRole('button', {name: '重新答题'}).click();
  for (let index = 0; index < 8; index++) await answer(page, index, index < 6);
  expect(await done()).toBe(true);
});

test('320px and 390px put the panel before the canvas without overflow', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '集合与逻辑学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#mainCanvas');
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    for (const mode of ['集合运算', '命题逻辑', '映射', '充分必要', '互动练习']) {
      await chooseMode(page, mode);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await panel.evaluate(node => node.getBoundingClientRect().top))
        .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
      for (const input of await panel.locator('input[type="range"]').all()) {
        expect(await input.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
      for (const button of await panel.locator('button').all()) {
        expect(await button.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
    }
  }
});
