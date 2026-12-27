const {test, expect} = require('@playwright/test');

const url = '/math/uni/number-theory.html';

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
  await group.locator(`button[data-correct="${correct}"]`).first().click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toBeVisible();
  await page.getByRole('button', {name: index === 7 ? '查看结果' : '下一题'}).click();
}

test('five number-theory modes expose semantic tabs and keyboard navigation', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);

  const tabs = page.getByRole('tablist', {name: '初等数论学习模式'}).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-sieve');
  await expect(page.getByRole('img', {name: /素数筛/})).toBeVisible();
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAttribute('aria-labelledby', 'tab-gcd');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  expect(errors).toEqual([]);
});

test('four exploration modes start with a short task and closed explanation', async ({page}) => {
  await page.goto(url);
  const cases = [
    {mode: '素数筛', selector: '#sieveTheory', phrase: '√N'},
    {mode: '欧几里得', selector: '#gcdTheory', phrase: 'gcd'},
    {mode: '模运算', selector: '#modTheory', phrase: '同余'},
    {mode: 'RSA', selector: '#rsaTheory', phrase: '密钥'},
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

test('nine sliders expose labels and synchronized values and canvas summaries', async ({page}) => {
  await page.goto(url);
  const sliderCounts = [];
  for (const mode of ['素数筛', '欧几里得', '模运算', 'RSA']) {
    await chooseMode(page, mode);
    const sliders = await page.locator('input[type="range"]').evaluateAll(elements => elements.map(element => ({
      id: element.id,
      labelCount: element.labels.length,
      valueText: element.getAttribute('aria-valuetext'),
    })));
    sliderCounts.push(sliders.length);
    expect(sliders.every(item => item.labelCount > 0 && item.valueText)).toBe(true);
  }
  expect(sliderCounts).toEqual([2, 2, 2, 3]);

  await chooseMode(page, '素数筛');
  await setRange(page, 'sieveN', 140);
  await expect(page.getByRole('slider', {name: '范围上限 N'})).toHaveAttribute('aria-valuetext', '范围上限 140');
  await expect(page.locator('#sieveNVal')).toHaveText('140');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /筛选范围到 140/);
  await page.locator('#sieveStep').click();
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /下一候选倍数 6/);

  await chooseMode(page, '欧几里得');
  await setRange(page, 'gcdA', 320);
  await expect(page.getByRole('slider', {name: '被除数 a'})).toHaveAttribute('aria-valuetext', '被除数 320');
  await expect(page.locator('#gcdAVal')).toHaveText('320');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /当前等式 320 = .*加/);
  await page.locator('#gcdNext').click();
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /当前第 1 步.*当前等式 105 = .*加/);
  await chooseMode(page, '模运算');
  await chooseMode(page, '欧几里得');
  await expect(page.locator('#gcdA')).toHaveValue('320');
  await expect(page.locator('#gcdAVal')).toHaveText('320');
  await expect(page.locator('#gcdTask')).toContainText('gcd(320, 105)');

  await chooseMode(page, '模运算');
  await setRange(page, 'modA', 25);
  await expect(page.getByRole('slider', {name: '步数 a'})).toHaveAttribute('aria-valuetext', '步数 25');
  await expect(page.locator('#modRes')).toHaveText('25 mod 12 = 1');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /25 mod 12 = 1/);
  await setRange(page, 'modN', 7);
  await expect(page.locator('#modRes')).toHaveText('25 mod 7 = 4');
  await expect(page.locator('#modClockClass')).toHaveText('模 7 循环');

  await chooseMode(page, 'RSA');
  await setRange(page, 'rsaP', 3);
  await expect(page.locator('#rsaPVal')).toHaveText('11');
  await expect(page.getByRole('slider', {name: '素数 p'})).toHaveAttribute('aria-valuetext', '素数 p 11');
  await setRange(page, 'rsaQ', 1);
  await setRange(page, 'rsaM', 12);
  await chooseMode(page, '模运算');
  await chooseMode(page, 'RSA');
  await expect(page.locator('#rsaP')).toHaveValue('3');
  await expect(page.locator('#rsaPVal')).toHaveText('11');
  await expect(page.locator('#rsaQ')).toHaveValue('1');
  await expect(page.locator('#rsaQVal')).toHaveText('5');
  await expect(page.locator('#rsaM')).toHaveValue('12');
  await chooseMode(page, '模运算');
  await expect(page.locator('#modN')).toHaveValue('7');
  await expect(page.locator('#modA')).toHaveValue('25');
  await expect(page.locator('#modRes')).toHaveText('25 mod 7 = 4');
  await expect(page.getByRole('slider', {name: '模数 n'})).toHaveAttribute('aria-valuetext', '模数 7');
  await chooseMode(page, 'RSA');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /RSA.*11/);
});

test('RSA only offers primes and blocks equal primes or messages outside the modulus', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, 'RSA');
  const p = page.getByRole('slider', {name: '素数 p'});
  const q = page.getByRole('slider', {name: '素数 q'});
  await expect(p).toHaveAttribute('aria-valuetext', '素数 p 3');
  await expect(q).toHaveAttribute('aria-valuetext', '素数 q 11');
  await expect(page.locator('#rsaPVal')).toHaveText('3');
  await expect(page.locator('#rsaQVal')).toHaveText('11');

  const pChoices = [];
  for (let index = 0; index <= 4; index++) {
    await setRange(page, 'rsaP', index);
    pChoices.push(Number(await page.locator('#rsaPVal').innerText()));
  }
  const qChoices = [];
  for (let index = 0; index <= 5; index++) {
    await setRange(page, 'rsaQ', index);
    qChoices.push(Number(await page.locator('#rsaQVal').innerText()));
  }
  const isPrime = value => value > 1 && Array.from({length: value - 2}, (_, offset) => offset + 2)
    .every(divisor => value % divisor !== 0);
  expect(pChoices.every(isPrime)).toBe(true);
  expect(qChoices.every(isPrime)).toBe(true);
  await setRange(page, 'rsaP', 0);
  await setRange(page, 'rsaQ', 3);
  await setRange(page, 'rsaM', 7);
  await expect(page.locator('#rsaError')).toBeEmpty();
  await expect(page.locator('#rsaInfo')).toContainText('密文 c');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /密文.*解密还原为 7/);

  await setRange(page, 'rsaP', 2);
  await setRange(page, 'rsaQ', 2);

  await expect(page.locator('#rsaError')).toContainText('p 和 q 必须不同');
  await expect(page.locator('#rsaInfo')).toBeEmpty();
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /必须不同/);

  await setRange(page, 'rsaP', 0);
  await setRange(page, 'rsaQ', 1);
  await setRange(page, 'rsaM', 15);
  await expect(page.locator('#rsaError')).toContainText('m 必须小于 n = 15');
  await expect(page.locator('#rsaInfo')).toBeEmpty();
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /m 必须小于 n = 15/);
});

test('quiz buttons announce first answers and preserve state across mode changes', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '练习');
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button')).toHaveCount(4);
  await panel.getByRole('group', {name: '第 1 题选项'}).locator('button[data-correct="true"]').click();
  await expect(page.getByRole('status', {name: '答题反馈'})).toContainText('✓');
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  for (const option of await panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button').all()) {
    await expect(option).toBeDisabled();
  }

  await chooseMode(page, '素数筛');
  await page.waitForTimeout(1900);
  await expect(page.getByRole('tabpanel').getByRole('heading', {name: /埃拉托斯特尼筛法/})).toBeVisible();
  await chooseMode(page, '练习');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).locator('button[aria-pressed="true"]')).toHaveCount(1);
  await expect(panel.locator('#quizScore')).toContainText('已答 1/8');
  await panel.getByRole('button', {name: '下一题'}).click();
  await expect(panel.getByRole('heading', {name: /第 2 \/ 8 题/})).toBeVisible();
  await panel.getByRole('button', {name: '重新答题'}).click();
  await expect(panel.locator('#quizScore')).toContainText('已答 0/8');
  await expect(panel.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first()).toBeEnabled();
});

test('completion needs all eight distinct answers and at least five correct', async ({page}) => {
  await page.goto(url);
  await chooseMode(page, '练习');
  const done = () => page.evaluate(() => PageProgress.isDone('number-theory'));
  expect(await done()).toBe(false);
  for (let index = 0; index < 8; index++) await answer(page, index, index < 4);
  expect(await done()).toBe(false);

  await page.getByRole('button', {name: '重新答题'}).click();
  for (let index = 0; index < 8; index++) await answer(page, index, index < 5);
  expect(await done()).toBe(true);
});

test('320px and 390px put the control panel before the canvas with touch-sized targets', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 800});
    await page.goto(url);
    const tabs = page.getByRole('tablist', {name: '初等数论学习模式'}).getByRole('tab');
    const panel = page.getByRole('tabpanel');
    const canvas = page.locator('#mainCanvas');
    for (const tab of await tabs.all()) {
      expect(await tab.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    expect(await panel.evaluate(node => node.getBoundingClientRect().top))
      .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
    for (const mode of ['素数筛', '欧几里得', '模运算', 'RSA', '练习']) {
      await chooseMode(page, mode);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      expect(await panel.evaluate(node => node.getBoundingClientRect().top))
        .toBeLessThan(await canvas.evaluate(node => node.getBoundingClientRect().top));
      for (const slider of await panel.locator('input[type="range"]').all()) {
        expect(await slider.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      }
    }
    const answerButton = page.getByRole('group', {name: '第 1 题选项'}).getByRole('button').first();
    expect(await answerButton.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
