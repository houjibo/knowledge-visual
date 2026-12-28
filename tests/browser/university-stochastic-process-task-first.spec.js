const {test, expect} = require('@playwright/test');

const url = '/math/uni/stochastic-process.html';

async function openTopic(page, id) {
  await page.getByRole('tab', {name: id}).click();
  return page.getByRole('tabpanel');
}

test('四个主题是具名语义页签并支持键盘切换', async ({page}) => {
  await page.goto(url);
  const list = page.getByRole('tablist', {name: '随机过程学习主题'});
  const tabs = list.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-markov');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-poisson');
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
});

test('三个实验先呈现可作答预测并保留详细说明', async ({page}) => {
  await page.goto(url);
  const predictions = [
    {tab: '马尔可夫链', card: '#task-markov', answer: '晴天（0.60）', feedback: '0.60'},
    {tab: '泊松过程', card: '#task-poisson', answer: '90 次', feedback: '90'},
    {tab: '布朗运动', card: '#task-brown', answer: '加倍', feedback: '翻倍'},
  ];
  for (const item of predictions) {
    const panel = await openTopic(page, item.tab);
    const task = panel.locator(item.card);
    await expect(task).toBeVisible();
    await expect(task.getByRole('button', {name: item.answer})).toBeVisible();
    await task.getByRole('button', {name: item.answer}).click();
    await expect(task.locator('[role="status"]')).toContainText(item.feedback);
    const explanation = panel.locator('details.explanation');
    await expect(explanation).toBeVisible();
    await expect(explanation).not.toHaveAttribute('open', '');
    await explanation.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(explanation).toHaveAttribute('open', '');
  }
});

test('所有参数滑杆有标签、同步读数并支持键盘值播报', async ({page}) => {
  await page.goto(url);
  const sliders = await page.locator('input[type="range"]').evaluateAll(elements => elements.map(element => ({
    id: element.id,
    hasLabel: element.labels.length > 0,
    valueText: element.getAttribute('aria-valuetext'),
  })));
  expect(sliders).toHaveLength(4);
  expect(sliders.every(item => item.hasLabel && item.valueText)).toBe(true);
  await expect(page.getByRole('slider', {name: '模拟速度'})).toBeVisible();
  await page.locator('#speedMarkov').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#speedVal')).toHaveText('4');
  await expect(page.locator('#speedMarkov')).toHaveAttribute('aria-valuetext', '4 档');
});

test('练习首答使用键盘按钮且反馈保持到主动下一题', async ({page}) => {
  await page.goto(url);
  await page.getByRole('tab', {name: '互动练习'}).click();
  const firstQuestion = '马尔可夫链的"无记忆性"是指：';
  await expect(page.locator('.quiz-q')).toContainText(firstQuestion);
  await page.getByRole('button', {name: 'B. 下一状态只依赖当前状态，与更早历史无关'}).click();
  await expect(page.locator('#fb')).toContainText('当前状态已包含所有预测未来的信息');
  await expect(page.getByRole('button', {name: '下一题'})).toBeVisible();
  await page.waitForTimeout(2600);
  await expect(page.locator('.quiz-q')).toContainText(firstQuestion);
  await page.getByRole('button', {name: '下一题'}).click();
  await expect(page.locator('.quiz-q')).toContainText('某马尔可夫链的概率分布');
});

test('练习仍为八题，4/8 不完成且 5/8 首答后完成', async ({page}) => {
  await page.goto(url);
  await page.getByRole('tab', {name: '互动练习'}).click();
  const correct = [1, 2, 3, 0, 1, 2, 2, 2];
  async function answerRound(correctCount) {
    for (let index = 0; index < correct.length; index++) {
      const choice = index < correctCount ? correct[index] : (correct[index] + 1) % 4;
      await page.locator('.quiz-opt').nth(choice).click();
      await page.getByRole('button', {name: index === correct.length - 1 ? '查看结果' : '下一题'}).click();
    }
  }
  await answerRound(4);
  await expect(page.locator('.quiz-final .score')).toHaveText('4 / 8');
  await expect(page.locator('.quiz-final .msg')).toContainText('继续加油');
  await page.getByRole('button', {name: /重新挑战/}).click();
  await answerRound(5);
  await expect(page.locator('.quiz-final .score')).toHaveText('5 / 8');
  await expect(page.locator('.quiz-final .msg')).toContainText('通过');
});

test('320px 下预测、说明与页签目标可用且无页面横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto(url);
  await expect(page.getByRole('tab', {name: '马尔可夫链'})).toBeVisible();
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    tabHeight: Math.round(Math.min(...[...document.querySelectorAll('[role="tab"]')].map(tab => tab.getBoundingClientRect().height)) * 100) / 100,
    taskHeight: Math.round(Math.min(...[...document.querySelectorAll('#sec-markov .prediction-option')].map(button => button.getBoundingClientRect().height)) * 100) / 100,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(320);
  expect(metrics.tabHeight).toBeGreaterThanOrEqual(44);
  expect(metrics.taskHeight).toBeGreaterThanOrEqual(44);
});
