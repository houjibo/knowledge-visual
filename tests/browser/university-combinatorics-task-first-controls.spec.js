const {test, expect} = require('@playwright/test');

const url = '/math/uni/combinatorics.html';
const correctAnswers = [0, 1, 1, 1, 2, 1, 1, 1];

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
  const option = correct ? correctAnswers[index] : (correctAnswers[index] + 1) % 4;
  await group.getByRole('button').nth(option).click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toBeVisible();
  if (index < 7) await page.getByRole('button', {name: '下一题'}).click();
}

test('five combinatorics modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '组合数学学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-perm');
  await expect(page.getByRole('img', {name: /组合/})).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-binom');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('four exploration modes start with a short task and collapsed explanations', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: '排列组合', selector: '#permTheory', phrase: '排列把'},
    {mode: '二项式定理', selector: '#binomTheory', phrase: '递推'},
    {mode: '鸽巢原理', selector: '#pigeonTheory', phrase: '13 个人'},
    {mode: '容斥原理', selector: '#inclTheory', phrase: '三个集合'},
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

test('permutation and combination ranges have names, stay valid and update results', async ({page}) => {
  await page.goto(url);
  const n = page.getByRole('slider', {name: '元素总数 n'});
  const k = page.getByRole('slider', {name: '选取个数 k'});
  await expect(n).toHaveAttribute('aria-valuetext', '元素总数 n 5');
  await setRange(page, 'permN', 8);
  await setRange(page, 'permK', 3);
  await expect(page.locator('#permKVal')).toHaveText('3');
  await expect(page.locator('#permResult')).toHaveText('56');
  await expect(page.locator('#permAlt')).toHaveText('336');
  await expect(page.locator('#permKFact')).toHaveText('6');
  await page.getByRole('button', {name: '排列 A(n,k)'}).click();
  await expect(page.getByRole('button', {name: '排列 A(n,k)'})).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', {name: '排列 A(n,k)'})).toBeFocused();
  await expect(page.locator('#permResult')).toHaveText('336');
  await setRange(page, 'permN', 3);
  await expect(k).toHaveAttribute('max', '3');
  await expect(k).toHaveValue('3');
  await expect(k).toHaveAttribute('aria-valuetext', '选取个数 k 3');
});

test('Pascal row control and pigeon distribution keep calculations and summaries in sync', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '二项式定理');
  await page.getByRole('button', {name: '点亮下一行'}).click();
  await expect(page.locator('#binomCurN')).toHaveText('n=0');
  await expect(page.locator('#binomRowSum')).toHaveText('1');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /第 0 行/);

  await chooseMode(page, '鸽巢原理');
  await setRange(page, 'pigeonM', 11);
  await setRange(page, 'pigeonN', 3);
  await expect(page.locator('#pigeonGuarantee')).toHaveText('⌈11/3⌉=4');
  await page.getByRole('button', {name: '随机分配'}).click();
  await expect(page.getByRole('status', {name: '分配结果'})).toContainText(/实际最大巢.*必有至少 4 只/);
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /11 只鸽子.*3 个巢.*保证至少一巢有 4 只/);
});

test('inclusion sliders cap the intersection and update union results', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '容斥原理');
  await setRange(page, 'inclA', 8);
  await setRange(page, 'inclB', 5);
  await setRange(page, 'inclAB', 8);
  await expect(page.getByRole('slider', {name: '交集大小'})).toHaveAttribute('max', '5');
  await expect(page.locator('#inclAB')).toHaveValue('5');
  await expect(page.locator('#inclUnion')).toHaveText('8');
  await expect(page.locator('#inclAOnly')).toHaveText('3');
  await expect(page.locator('#inclBOnly')).toHaveText('0');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /并集 8/);
});

test('reduced motion avoids continuous frame loops and completes pigeon placement at once', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.addInitScript(() => {
    window.__rafCalls = 0;
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => {
      window.__rafCalls += 1;
      return original(callback);
    };
  });
  await page.goto(url);
  await page.waitForTimeout(200);
  await chooseMode(page, '鸽巢原理');
  await page.getByRole('button', {name: '随机分配'}).click();
  await expect(page.getByRole('status', {name: '分配结果'})).toContainText(/实际最大巢/);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.__rafCalls)).toBe(0);
});

test('quiz retains a first answer and feedback across modes without timed advancement', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '互动练习');
  const panel = page.getByRole('tabpanel');
  const group = panel.getByRole('group', {name: '第 1 题选项'});
  await expect(group.getByRole('button')).toHaveCount(4);
  await group.getByRole('button').nth(0).click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('✓');
  await expect(panel.getByRole('button', {name: '下一题'})).toBeFocused();
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  for (const option of await group.getByRole('button').all()) await expect(option).toBeDisabled();
  await page.waitForTimeout(2000);
  await expect(panel.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();

  await chooseMode(page, '排列组合');
  await chooseMode(page, '互动练习');
  await expect(panel.getByRole('status', {name: '答题反馈'})).toContainText('✓');
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  await panel.getByRole('button', {name: '下一题'}).click();
  await expect(panel.getByRole('heading', {name: /第 2 \/ 8 题/})).toBeVisible();
  await expect(panel.getByRole('heading', {name: /第 2 \/ 8 题/})).toBeFocused();
  await panel.getByRole('button', {name: '上一题'}).click();
  await expect(panel.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeVisible();
  await expect(panel.getByRole('heading', {name: /第 1 \/ 8 题/})).toBeFocused();
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button').nth(0)).toHaveAttribute('aria-pressed', 'true');
});

test('completion requires six correct first answers and explicit result viewing', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '互动练习');
  const done = () => page.evaluate(() => PageProgress.isDone('combinatorics'));
  expect(await done()).toBe(false);
  for (let index = 0; index < 8; index++) await answer(page, index, index < 5);
  expect(await done()).toBe(false);
  await page.getByRole('button', {name: '查看结果'}).click();
  expect(await done()).toBe(false);
  await page.getByRole('button', {name: '重新答题'}).click();
  for (let index = 0; index < 8; index++) await answer(page, index, index < 6);
  expect(await done()).toBe(false);
  await page.getByRole('button', {name: '查看结果'}).click();
  expect(await done()).toBe(true);
});

test('320px and 390px show the panel before the canvas and preserve usable controls', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '组合数学学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#mainCanvas');
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    for (const mode of ['排列组合', '二项式定理', '鸽巢原理', '容斥原理', '互动练习']) {
      await chooseMode(page, mode);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await panel.evaluate(node => node.getBoundingClientRect().top))
        .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
      expect(await panel.evaluate(node => getComputedStyle(node).maxHeight)).toBe('none');
      for (const input of await panel.locator('input[type="range"]').all()) {
        expect(await input.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
      for (const button of await panel.locator('button').all()) {
        expect(await button.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
    }
  }
  await page.setViewportSize({width: 1280, height: 800});
  await page.goto(url);
  expect(await page.locator('#mainCanvas').evaluate(node => node.getBoundingClientRect().left))
    .toBeLessThan(await page.getByRole('tabpanel').evaluate(node => node.getBoundingClientRect().left));
});
