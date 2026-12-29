const {test, expect} = require('@playwright/test');

const topic = '/math/middle/square-cube-roots.html';

async function solveSquareSeven(page) {
  await page.locator('#case-select').selectOption('sq-49');
  await page.locator('#prediction').fill('7');
  await page.locator('#predict-submit').click();
  await page.locator('#reason-options input[value="inverse"]').check();
  await page.locator('#reason-submit').click();
  await page.locator('#calculate').click();
}

test('根号概念提示默认收起，并可用键盘按需展开', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const hint = page.locator('#root-concepts');
  await expect(hint).not.toHaveAttribute('open', '');
  const summary = hint.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(hint).toHaveAttribute('open', '');
  await expect(hint).toContainText('√a 只表示非负的算术平方根');
  await page.keyboard.press('Space');
  await expect(hint).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('概念提示收起时预测、解释和计算器闯关仍独立运行', async ({page}) => {
  await page.goto(topic);
  const hint = page.locator('#root-concepts');
  await expect(hint).not.toHaveAttribute('open', '');
  await solveSquareSeven(page);
  await expect(page.locator('#challenge-answer')).toContainText('方程 x²=49 有 ±7 两个平方根');
  await expect(hint).not.toHaveAttribute('open', '');
  await expect(page.locator('#progress-detail')).toContainText('1/6');
});
