const {test, expect} = require('@playwright/test');

const topic = '/math/uni/statistics.html';

async function openTab(page, name) {
  const tab = page.getByRole('tab', {name});
  await tab.focus();
  await page.keyboard.press('Enter');
  return tab;
}

test('320px 主模式可用语义页签和方向键导航', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel', {name: '置信区间'})).toBeVisible();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('点估计先预测标准误变化，错后可以订正', async ({page}) => {
  await page.goto(topic);
  const prompt = page.locator('.estimation-prediction');
  await expect(prompt).toBeVisible();
  await prompt.getByRole('button', {name: '保持不变'}).click();
  await expect(page.locator('#estimation-prediction-feedback')).toContainText('再试一次');
  await prompt.getByRole('button', {name: '减半'}).click();
  await expect(page.locator('#estimation-prediction-feedback')).toContainText('约减半');
  await expect(prompt.getByRole('button', {name: '减半'})).toBeDisabled();
  await expect(page.locator('#done-mark')).toBeHidden();
});

test('估计量评价默认折叠，键盘可按需展开', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  const guide = page.locator('#estimator-details');
  await expect(guide).not.toHaveAttribute('open', '');
  const summary = guide.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(guide).toHaveAttribute('open', '');
  await expect(guide).toContainText('无偏性');
  await page.keyboard.press('Space');
  await expect(guide).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});

test('综合练习选项是可键盘操作的原生按钮', async ({page}) => {
  await page.goto(topic);
  await openTab(page, '综合练习');
  const options = page.locator('#quizContainer .quiz-opt');
  await expect(options).toHaveCount(24);
  const correct = page.locator('#quizContainer .quiz-opt[data-qi="0"][data-oi="3"]');
  await correct.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#quizScore')).toContainText('1/1');
  await expect(page.locator('#qe-0')).toBeVisible();
});

test('使用原有四个模式与六道首答正确题仍记录完成', async ({page}) => {
  await page.goto(topic);
  for (const name of ['置信区间', '假设检验', '点估计', '综合练习']) await openTab(page, name);
  const answers = [3, 1, 2, 1, 0, 1];
  for (let qi = 0; qi < answers.length; qi++) {
    await page.locator(`#quizContainer .quiz-opt[data-qi="${qi}"][data-oi="${answers[qi]}"]`).click();
  }
  await expect(page.locator('#done-mark')).toBeVisible();
});

test('更改样本量后新组统计不混入旧样本', async ({page}) => {
  await page.goto(topic);
  await page.locator('#btnAddSample').click();
  await expect(page.locator('#estBiasInfo')).toContainText('11次抽样');
  await page.locator('#estN').fill('40');
  await expect(page.locator('#estNVal')).toHaveText('40');
  await expect(page.locator('#estMean')).toHaveText('—');
  await expect(page.locator('#estBiasInfo')).toContainText('n=40');
  await page.locator('#btnAddSample').click();
  await expect(page.locator('#estBiasInfo')).toContainText('10次抽样');
});

test('任一题首次答错时不触发原有完成状态', async ({page}) => {
  await page.goto(topic);
  for (const name of ['置信区间', '假设检验', '点估计', '综合练习']) await openTab(page, name);
  await page.locator('#quizContainer .quiz-opt[data-qi="0"][data-oi="0"]').click();
  const answers = [1, 2, 1, 0, 1];
  for (let index = 1; index < answers.length + 1; index++) {
    await page.locator(`#quizContainer .quiz-opt[data-qi="${index}"][data-oi="${answers[index - 1]}"]`).click();
  }
  await expect(page.locator('#done-mark')).toBeHidden();
});
