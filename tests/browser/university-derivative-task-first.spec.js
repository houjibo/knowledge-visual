const {test, expect} = require('@playwright/test');

const url = '/math/uni/derivative.html';
const tasks = {
  definition: /拖小 Δx.*割线斜率.*切线/,
  derive: /先说出下一步.*按钮核对推导/,
  higher: /移动 x₀.*f'' 符号与曲线凹凸/,
  differential: /缩小 dx.*Δy 和 dy 的差值/,
  quiz: /独立选.*反馈.*答对 5\/8 题完成/,
};

test('五种模式先显示与当前操作对应的短任务', async ({page}) => {
  await page.goto(url);
  for (const [mode, task] of Object.entries(tasks)) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
    await expect(page.locator('#panel .task-prompt')).toBeVisible();
    await expect(page.locator('#panel .task-prompt')).toContainText(task);
  }
});

test('推导例题、高阶导数和微分说明默认收起且内容保留', async ({page}) => {
  await page.goto(url);

  await page.locator('.tab[data-mode="derive"]').click();
  const example = page.locator('#deriveExample');
  await expect(example).toBeVisible();
  await expect(example).not.toHaveAttribute('open', '');
  await expect(example).toContainText('应用例题');
  await example.locator('summary').click();
  await expect(example).toHaveAttribute('open', '');
  await expect(example).toContainText('x⁵');

  await page.locator('.tab[data-mode="higher"]').click();
  const higher = page.locator('#higherExplanation');
  await expect(higher).toBeVisible();
  await expect(higher).not.toHaveAttribute('open', '');
  await expect(higher).toContainText('拐点');

  await page.locator('.tab[data-mode="differential"]').click();
  const differential = page.locator('#differentialExplanation');
  await expect(differential).toBeVisible();
  await expect(differential).not.toHaveAttribute('open', '');
  await expect(differential).toContainText('链式法则');
});

test('补充说明可用键盘展开和收起', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="higher"]').click();
  const summary = page.locator('#higherExplanation summary');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#higherExplanation')).toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS('min-height', '44px');
  await page.keyboard.press('Enter');
  await expect(page.locator('#higherExplanation')).not.toHaveAttribute('open', '');
});

test('320px 和 390px 的交互目标至少 44px 且无横向溢出', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto(url);
    for (const mode of Object.keys(tasks)) {
      await page.locator(`.tab[data-mode="${mode}"]`).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      const controls = page.locator('#panel button, #panel input[type="range"], #panel summary');
      for (const control of await controls.all()) {
        await expect(control).toBeVisible();
        expect(await control.evaluate(element => element.getBoundingClientRect().height))
          .toBeGreaterThanOrEqual(44);
      }
    }
  }
});

test('缩小 dx 会更新可见值、可访问值和微分误差', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="differential"]').click();
  const dx = page.getByRole('slider', {name: 'dx'});
  const initialError = Number(await page.locator('#dyErrorValue').textContent());
  await dx.focus();
  await page.keyboard.press('Home');
  await expect(dx).toBeFocused();
  await expect(dx).toHaveAttribute('aria-valuetext', 'dx = 0.01');
  await expect(page.locator('#dxValue')).toHaveText('0.01');
  expect(Number(await page.locator('#dyErrorValue').textContent())).toBeLessThan(initialError);
});

test('练习任务提示与五题正确完成门槛一致', async ({page}) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto(url);
  await page.locator('.tab[data-mode="quiz"]').click();
  await expect(page.locator('#panel .task-prompt')).toContainText('5/8 题');
  await expect(page.locator('#quizScore')).toContainText('答对 0');
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'))).toBeNull();
});
