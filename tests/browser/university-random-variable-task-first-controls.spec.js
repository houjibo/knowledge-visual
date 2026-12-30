const {test, expect} = require('@playwright/test');

const url = '/math/uni/random-variable.html';

async function openTopic(page, name) {
  await page.getByRole('tab', {name}).click();
  return page.getByRole('tabpanel');
}

test('四个主题页签有语义关系并支持方向键、Home 与 End', async ({page}) => {
  await page.goto(url);
  const list = page.getByRole('tablist', {name: '随机变量主题'});
  const tabs = list.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-distributions');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'tab-lln');
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
});

test('分布、大数定律和中心极限定理均先给可重试的短预测', async ({page}) => {
  await page.goto(url);
  const predictions = [
    {topic: '常见分布', card: '#task-distribution', wrong: '3 次左右', right: '6 次左右', result: '20 × 0.30 = 6'},
    {topic: '大数定律', card: '#task-lln', wrong: '每次都恰好是 0.50', right: '总体上靠近 0.50', result: '0.50'},
    {topic: '中心极限定理', card: '#task-clt', wrong: '保持原始形状', right: '逐渐接近钟形', result: '正态'},
  ];
  for (const prediction of predictions) {
    const panel = await openTopic(page, prediction.topic);
    const task = panel.locator(prediction.card);
    await expect(task).toBeVisible();
    await task.getByRole('button', {name: prediction.wrong}).click();
    await expect(task.getByRole('status')).toContainText('再试');
    await task.getByRole('button', {name: prediction.right}).click();
    await expect(task.getByRole('status')).toContainText(prediction.result);
    await expect(task).toHaveAttribute('data-complete', 'true');
  }
});

test('解释性内容默认收起，分布模型和模拟控件仍可操作', async ({page}) => {
  await page.goto(url);
  const distributionDetails = page.locator('#sec-distributions details.explanation');
  await expect(distributionDetails).toBeVisible();
  await expect(distributionDetails).not.toHaveAttribute('open', '');
  await distributionDetails.locator('summary').click();
  await expect(distributionDetails).toHaveAttribute('open', '');
  await expect(distributionDetails).toContainText('P(X=k)');

  await expect(page.locator('#infoMean')).toHaveText('6.000');
  await expect(page.locator('#infoVar')).toHaveText('4.200');
  await expect(page.locator('#distCanvas')).toHaveAttribute('aria-label', /期望 6\.000/);
  await page.locator('#param_n').fill('30');
  await expect(page.locator('#infoMean')).toHaveText('9.000');

  const lln = await openTopic(page, '大数定律');
  await lln.getByRole('button', {name: '抛掷一批'}).click();
  await expect(page.locator('#llnCount')).toHaveText('10');
  await expect(page.locator('#llnFreq')).not.toHaveText('—');
  await expect(page.locator('#llnCanvas')).toHaveAttribute('aria-label', /共 10 次/);
  await page.locator('#llnP').fill('60');
  await expect(page.locator('#llnCount')).toHaveText('0');

  const clt = await openTopic(page, '中心极限定理');
  await clt.getByRole('button', {name: '抽样一次'}).click();
  await expect(page.locator('#cltTheoryMean')).toHaveText('0.500');
  await expect(page.locator('#cltTheoryStd')).toHaveText('0.129');
  await expect(page.locator('#cltSampleMean')).not.toHaveText('—');
  await expect(page.locator('#cltCanvas')).toHaveAttribute('aria-label', /已有 1000 组样本/);
  await page.locator('#cltN').fill('6');
  await expect(page.locator('#cltSampleMean')).toHaveText('—');
  await clt.getByRole('button', {name: '抽样一次'}).click();
  await expect(page.locator('#cltTheoryStd')).toHaveText('0.118');
  await page.locator('#cltDist').selectOption('exponential');
  await expect(page.locator('#cltSampleMean')).toHaveText('—');
});

test('分布、抛掷和抽样滑杆有标签并同步读数', async ({page}) => {
  await page.goto(url);
  const expected = [
    {tab: '常见分布', sliders: [['#param_n', '试验次数 n'], ['#param_p', '成功概率 p']]},
    {tab: '大数定律', sliders: [['#llnBatch', '每次抛掷数量'], ['#llnP', '硬币正面概率 p']]},
    {tab: '中心极限定理', sliders: [['#cltN', '每组样本量 n'], ['#cltGroups', '抽样组数']]},
  ];
  for (const group of expected) {
    await openTopic(page, group.tab);
    for (const [selector, name] of group.sliders) {
      const slider = page.locator(selector);
      await expect(slider).toHaveAccessibleName(name);
      await expect(slider).toHaveAttribute('aria-valuetext', /.+/);
    }
  }
  await openTopic(page, '常见分布');
  await page.locator('#param_n').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#pval_n')).toHaveText('21');
  await expect(page.locator('#param_n')).toHaveAttribute('aria-valuetext', '21 次试验');
});

test('测验选项是键盘按钮，反馈保留且首答决定得分', async ({page}) => {
  await page.goto(url);
  await page.getByRole('tab', {name: '互动练习'}).click();
  const options = page.locator('.quiz-opt');
  await expect(options).toHaveCount(4);
  expect(await options.evaluateAll(items => items.every(item => item.tagName === 'BUTTON'))).toBe(true);
  await options.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#quizScore')).toContainText('0/1');
  await expect(page.locator('#quizExplain')).toBeVisible();
  await expect(options.nth(0)).toBeDisabled();
  await expect(page.locator('#quizScore')).toContainText('0/1');
  await page.locator('#quizNext').click();
  await expect(page.locator('.quiz-opt').nth(0)).toBeFocused();
});

test('练习保留八题，4/8 不完成且 5/8 首答后完成', async ({page}) => {
  await page.addInitScript(() => {
    window.randomVariableCompletionCalls = [];
  });
  await page.goto(url);
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.randomVariableCompletionCalls.push(key);
  });
  await page.getByRole('tab', {name: '互动练习'}).click();
  const answerKeys = [0, 2, 1, 0, 1, 2, 1, 1];
  for (let index = 0; index < answerKeys.length; index++) {
    const chosen = index < 4 ? answerKeys[index] : (answerKeys[index] + 1) % 4;
    await page.locator('.quiz-opt').nth(chosen).click();
    if (index < answerKeys.length - 1) await page.getByRole('button', {name: '下一题'}).click();
  }
  await expect(page.locator('#quizScore')).toContainText('4/8');
  await page.locator('#quizNext').click();
  await expect(page.locator('.quiz-final .score')).toHaveText('4 / 8');
  await expect(page.locator('.quiz-final .msg')).toContainText('重新挑战');
  await page.getByRole('button', {name: '重新挑战'}).click();
  await expect(page.locator('.quiz-card .question')).toContainText('设 X ~ B(100, 0.3)');
  await expect(page.locator('.quiz-opt').nth(0)).toBeFocused();
  await expect(page.locator('.quiz-opt').nth(0)).toBeEnabled();
  expect(await page.evaluate(() => randomVariableCompletionCalls)).toEqual([]);

  await page.reload();
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.randomVariableCompletionCalls.push(key);
  });
  await page.getByRole('tab', {name: '互动练习'}).click();
  for (let index = 0; index < answerKeys.length; index++) {
    const chosen = index < 5 ? answerKeys[index] : (answerKeys[index] + 1) % 4;
    await page.locator('.quiz-opt').nth(chosen).click();
    if (index < answerKeys.length - 1) await page.getByRole('button', {name: '下一题'}).click();
  }
  await expect(page.locator('#quizScore')).toContainText('5/8');
  await page.locator('#quizNext').click();
  await expect(page.locator('.quiz-final .score')).toHaveText('5 / 8');
  await expect(page.locator('.quiz-final .msg')).toContainText('达成目标');
  expect(await page.evaluate(() => randomVariableCompletionCalls)).toEqual(['random-variable']);
});

test('320px 首屏优先呈现预测卡，页面没有横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(url);
  const metrics = await page.evaluate(() => {
    const task = document.querySelector('#task-distribution');
    const canvas = document.querySelector('#distCanvas');
    const heading = document.querySelector('header h1').getBoundingClientRect();
    const navigation = document.querySelector('.kv-nav').getBoundingClientRect();
    return {
      viewport: innerWidth,
      pageWidth: document.documentElement.scrollWidth,
      taskBeforeCanvas: Boolean(task.compareDocumentPosition(canvas) & Node.DOCUMENT_POSITION_FOLLOWING),
      taskBottom: Math.round(task.getBoundingClientRect().bottom),
      taskButtons: [...task.querySelectorAll('button')].map(button => Math.round(button.getBoundingClientRect().height)),
      headingBelowNavigation: heading.top >= navigation.bottom,
    };
  });
  expect(metrics.pageWidth).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.taskBeforeCanvas).toBe(true);
  expect(metrics.taskBottom).toBeLessThan(740);
  expect(metrics.taskButtons.every(height => height >= 44)).toBe(true);
  expect(metrics.headingBelowNavigation).toBe(true);
});
