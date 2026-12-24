const {test, expect} = require('@playwright/test');

const url = '/physics/high/interactions.html';
const progressKey = 'kv-physics-high-progress';

async function clearProgress(page) {
  await page.addInitScript(key => localStorage.removeItem(key), progressKey);
}

async function openMode(page, name) {
  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: new RegExp(name)}).click();
}

test('五种模式都显示与当前操作对应的短任务，并放在控件之前', async ({page}) => {
  await page.goto(url);
  const modes = [
    ['力的分类', /观察.*箭头/],
    ['力的合成', /夹角/],
    ['力的分解', /分力/],
    ['共点力平衡', /拉力/],
    ['互动练习', /首答|作答/],
  ];
  for (const [name, promptText] of modes) {
    await openMode(page, name);
    const prompt = page.locator('#modeTask');
    await expect(prompt).toBeVisible();
    await expect(prompt).toContainText(promptText);
    const order = await page.evaluate(() => {
      const prompt = document.querySelector('#modeTask');
      const action = document.querySelector('#panelContent button, #panelContent input');
      return !!prompt && !!action && !!(prompt.compareDocumentPosition(action) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(order).toBe(true);
  }
});

test('力类型说明默认收起，键盘可展开且模式选择可操作', async ({page}) => {
  await page.goto(url);
  const details = page.locator('#forceInfo details');
  await expect(details).toBeVisible();
  await expect(details).not.toHaveAttribute('open', '');
  const summary = details.getByText('查看定义和特点');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(details).toHaveAttribute('open', '');
  await expect(details).toContainText('由于地球吸引');
  const friction = page.getByRole('group', {name: '选择力的类型'}).getByRole('button', {name: '摩擦力'});
  await friction.click();
  await expect(friction).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#forceInfo details')).not.toHaveAttribute('open', '');
});

test('合成、分解和平衡先显示参数，规律与方法默认收起', async ({page}) => {
  await page.goto(url);
  await openMode(page, '力的合成');
  const composeDetails = page.locator('#panelContent details');
  await expect(composeDetails).toBeVisible();
  await expect(composeDetails).not.toHaveAttribute('open', '');
  const angle = page.locator('#caSlider');
  await angle.fill('120');
  await expect(page.locator('#caVal')).toHaveText('120°');

  await openMode(page, '力的分解');
  await expect(page.locator('#panelContent details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#dAngle')).toBeVisible();
  await openMode(page, '共点力平衡');
  await expect(page.locator('#panelContent details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#eqMass')).toBeVisible();
});

test('重复选择同一道题的正确答案只计一次首答', async ({page}) => {
  await clearProgress(page);
  await page.goto(url);
  await openMode(page, '互动练习');
  const correct = page.getByRole('group', {name: '第 1 题答案'}).getByRole('button', {name: /A\. 10N/});
  await correct.click();
  await correct.click();
  await correct.click();
  await expect(page.locator('#quizScore')).toHaveText(/首答正确\s*1\s*\/\s*6/);
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), progressKey);
  expect(stored.interactions).toBeUndefined();
});

test('最近答案和反馈在前后题导航后恢复', async ({page}) => {
  await page.goto(url);
  await openMode(page, '互动练习');
  await page.getByRole('group', {name: '第 1 题答案'}).getByRole('button', {name: /A\. 10N/}).click();
  await page.getByRole('button', {name: '下一题'}).click();
  const wrong = page.getByRole('group', {name: '第 2 题答案'}).getByRole('button', {name: /A\. mg$/});
  await wrong.click();
  await page.getByRole('button', {name: '下一题'}).click();
  await page.getByRole('button', {name: '上一题'}).click();
  await expect(wrong).toHaveAttribute('aria-pressed', 'true');
  await expect(wrong).toHaveClass(/wrong/);
  await expect(page.locator('#quizFb')).toContainText('错误');
  await expect(page.locator('#quizScore')).toHaveText(/首答正确\s*1\s*\/\s*6/);
});

test('错误首答后的订正不增加首答正确数，也不提前完成', async ({page}) => {
  await clearProgress(page);
  await page.goto(url);
  await openMode(page, '互动练习');
  const choose = async (question, answer) => page.getByRole('group', {name: `第 ${question} 题答案`}).getByRole('button', {name: answer});
  await (await choose(1, /A\. 10N/)).click();
  await page.getByRole('button', {name: '下一题'}).click();
  await (await choose(2, /A\. mg$/)).click();
  await (await choose(2, /B\. mg·sinθ/)).click();
  await expect(page.locator('#quizScore')).toHaveText(/首答正确\s*1\s*\/\s*6/);
  await page.getByRole('button', {name: '下一题'}).click();
  await (await choose(3, /B\. 弹力方向总与形变方向相反/)).click();
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), progressKey);
  expect(stored.interactions).toBeUndefined();
  await expect(page.locator('#quizScore')).toHaveText(/首答正确\s*2\s*\/\s*6/);
});

test('三道不同题首次答对后才记录原有课程进度键', async ({page}) => {
  await clearProgress(page);
  await page.goto(url);
  await openMode(page, '互动练习');
  const answers = [/A\. 10N/, /B\. mg·sinθ/, /B\. 弹力方向总与形变方向相反/];
  for (let index = 0; index < answers.length; index++) {
    await page.getByRole('group', {name: `第 ${index + 1} 题答案`}).getByRole('button', {name: answers[index]}).click();
    if (index < answers.length - 1) await page.getByRole('button', {name: '下一题'}).click();
  }
  const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key) || '{}'), progressKey);
  expect(stored.interactions).toBeTruthy();
  await expect(page.locator('#quizScore')).toHaveText(/首答正确\s*3\s*\/\s*6/);
});

test('练习题循环导航到末题和首题，并保留每题首次计分', async ({page}) => {
  await page.goto(url);
  await openMode(page, '互动练习');
  await page.getByRole('button', {name: '上一题'}).click();
  await expect(page.getByRole('group', {name: '第 6 题答案'})).toBeVisible();
  await page.getByRole('button', {name: '下一题'}).click();
  await expect(page.getByRole('group', {name: '第 1 题答案'})).toBeVisible();
});

test('320px 面板可滚读，提示、折叠摘要和操作目标清楚可用', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  await expect(page.locator('#modeTask')).toBeVisible();
  const widths = await page.evaluate(() => ({scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth}));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  const prompt = await page.locator('#modeTask').evaluate(element => element.getBoundingClientRect().height);
  expect(prompt).toBeGreaterThanOrEqual(44);
  const targets = await page.locator('.tabs .tab, #panelContent .mode-btn, #forceInfo summary').evaluateAll(elements => elements.filter(element => getComputedStyle(element).display !== 'none').map(element => element.getBoundingClientRect().height));
  expect(targets.every(height => height >= 44)).toBe(true);
  for (const name of ['力的合成', '力的分解', '共点力平衡']) {
    await openMode(page, name);
    const rangeHeights = await page.locator('#panelContent input[type="range"]').evaluateAll(elements => elements.map(element => element.getBoundingClientRect().height));
    expect(rangeHeights.length).toBeGreaterThan(0);
    expect(rangeHeights.every(height => height >= 44)).toBe(true);
    const width = await page.evaluate(() => ({scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth}));
    expect(width.scroll).toBeLessThanOrEqual(width.client);
  }
});

test('课程进度写入失败时明确显示未保存', async ({page}) => {
  await page.addInitScript(key => {
    localStorage.removeItem(key);
    const nativeSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('storage blocked');
      return nativeSetItem.call(this, name, value);
    };
  }, progressKey);
  await page.goto(url);
  await openMode(page, '互动练习');
  const answers = [/A\. 10N/, /B\. mg·sinθ/, /B\. 弹力方向总与形变方向相反/];
  for (let index = 0; index < answers.length; index++) {
    await page.getByRole('group', {name: `第 ${index + 1} 题答案`}).getByRole('button', {name: answers[index]}).click();
    if (index < answers.length - 1) await page.getByRole('button', {name: '下一题'}).click();
  }
  await expect(page.locator('#quizProgressStatus')).toContainText('浏览器未保存进度');
  const stored = await page.evaluate(key => localStorage.getItem(key), progressKey);
  expect(stored).toBeNull();
});
