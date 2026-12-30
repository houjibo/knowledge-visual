const {test, expect} = require('@playwright/test');

async function openTopic(page, name) {
  await page.getByRole('tab', {name}).click();
  return page.getByRole('tabpanel');
}

async function setSystem(page, rows) {
  const ids = [
    ['a00','a01','a02','b0'],
    ['a10','a11','a12','b1'],
    ['a20','a21','a22','b2'],
  ];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      await page.locator(`#${ids[row][col]}`).fill(String(rows[row][col]));
    }
  }
}

async function finishElimination(page) {
  for (let step = 0; step < 20; step++) {
    if (await page.locator('#gaussResult').innerText()) return;
    await page.locator('#gaussNext').click();
  }
}

test('四个主题页签使用语义关系并支持方向键导航', async ({page}) => {
  await page.goto('/math/uni/linear-systems.html');
  const list = page.getByRole('tablist', {name: '线性方程组主题'});
  const tabs = list.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'topic-gauss');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.nth(3)).toBeFocused();
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'topic-practice');
});

test('高斯任务按有效矩阵分类，错误可重试且改数会重置', async ({page}) => {
  await page.goto('/math/uni/linear-systems.html');
  await page.evaluate(() => {
    window.__progressMarks = [];
    const original = PageProgress.markDone.bind(PageProgress);
    PageProgress.markDone = key => { window.__progressMarks.push(key); return original(key); };
  });
  const task = page.locator('#task-gauss');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '唯一解'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '无解'}).click();
  await expect(task.getByRole('status')).toContainText('rank(A)');
  await expect(task).toHaveAttribute('data-complete', 'true');
  expect(await page.evaluate(() => window.__progressMarks)).toEqual([]);

  await setSystem(page, [[0,1,0,2],[1,0,0,1],[0,0,1,3]]);
  await expect(task).toHaveAttribute('data-complete', 'false');
  await task.getByRole('button', {name: '唯一解'}).click();
  await expect(task.getByRole('status')).toContainText('唯一解');
  await finishElimination(page);
  await expect(page.locator('#gaussResult')).toContainText('x = 1, y = 2, z = 3');

  await setSystem(page, [[0,1,0,1],[0,0,1,2],[0,1,1,3]]);
  await expect(task).toHaveAttribute('data-complete', 'false');
  await task.getByRole('button', {name: '无穷多解'}).click();
  await expect(task.getByRole('status')).toContainText('自由变量');
  await finishElimination(page);
  await expect(page.locator('#gaussResult')).toContainText('无穷多解');

  await setSystem(page, [[1,0,0,1],[1,0,0,2],[0,1,0,3]]);
  await task.getByRole('button', {name: '无解'}).click();
  await expect(task.getByRole('status')).toContainText('矛盾');
  await finishElimination(page);
  await expect(page.locator('#gaussResult')).toContainText('无解');
});

test('几何和结构有短任务、折叠说明与同步的 Canvas 状态', async ({page}) => {
  await page.goto('/math/uni/linear-systems.html');
  let panel = await openTopic(page, '几何意义');
  const geoTask = panel.locator('#task-geometry');
  await expect(geoTask).toBeVisible();
  await geoTask.getByRole('button', {name: '会改变解集'}).click();
  await expect(geoTask.getByRole('status')).toContainText('再试');
  await geoTask.getByRole('button', {name: '只改变视角'}).click();
  await expect(geoTask.getByRole('status')).toContainText('解集不变');
  await expect(page.locator('#geoCanvas')).toHaveAttribute('aria-label', /三个平面/);
  await expect(panel.locator('details.explanation').first()).not.toHaveAttribute('open', '');
  const geoSlider = page.locator('#geoRotX');
  await expect(geoSlider).toHaveAccessibleName('绕 X 轴旋转视角');
  await geoSlider.evaluate(range => { range.value = '22'; range.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(geoSlider).toHaveAttribute('aria-valuetext', '22 度');
  await expect(page.locator('#geoCanvas')).toHaveAttribute('aria-label', /视角 22 度/);

  panel = await openTopic(page, '解的结构');
  const structTask = panel.locator('#task-structure');
  await structTask.getByRole('button', {name: '会改变维数'}).click();
  await expect(structTask.getByRole('status')).toContainText('再试');
  await structTask.getByRole('button', {name: '只改变解的位置'}).click();
  await expect(structTask.getByRole('status')).toContainText('维数不变');
  await expect(page.locator('#structCanvas')).toHaveAttribute('aria-label', /解空间/);
  await expect(page.locator('#structT')).toHaveAccessibleName('解空间参数 t');
  await page.locator('[data-struct="plane"]').click();
  await expect(page.locator('#structCanvas')).toHaveAttribute('aria-label', /二维/);
  await expect(page.locator('#structS')).toBeVisible();
});

test('测验按首答锁定，逐题导航并显示重试总结', async ({page}) => {
  await page.addInitScript(() => { window.linearQuizMarks = []; });
  await page.goto('/math/uni/linear-systems.html');
  await page.evaluate(() => {
    PageProgress.isDone = () => false;
    PageProgress.markDone = key => window.linearQuizMarks.push(key);
  });
  await openTopic(page, '互动练习');
  const options = page.locator('.quiz-opt');
  await expect(options).toHaveCount(4);
  await expect(options.first()).toHaveRole('button');
  await expect(page.locator('#quizNext')).toBeDisabled();
  await options.nth(1).click();
  await expect(options.nth(1)).toBeDisabled();
  await expect(page.locator('#quizMsg')).toContainText('错误');
  await expect(page.locator('#quizNext')).toBeEnabled();
  await expect(page.locator('#quizNext')).toBeFocused();
  await page.locator('#quizNext').click();
  await expect(page.locator('.quiz-opt').first()).toBeFocused();
  await page.locator('#quizPrev').click();
  await expect(page.locator('.quiz-opt').nth(1)).toBeDisabled();
  await expect(page.locator('#quizNext')).toBeFocused();
  await page.locator('#quizNext').click();
  for (let index = 1; index < 5; index++) {
    const answer = await page.evaluate(() => quizzes[currentQuiz].ans);
    await page.locator('.quiz-opt').nth(answer).click();
    await page.locator('#quizNext').click();
  }
  await expect(page.locator('#quizSummary')).toContainText('4/5');
  expect(await page.evaluate(() => window.linearQuizMarks)).toEqual([]);
  await page.locator('#quizRetry').click();
  await expect(page.locator('.quiz-opt').first()).toBeEnabled();
  for (let index = 0; index < 5; index++) {
    const answer = await page.evaluate(() => quizzes[currentQuiz].ans);
    await page.locator('.quiz-opt').nth(answer).click();
    await page.locator('#quizNext').click();
  }
  await expect(page.locator('#quizSummary')).toContainText('5/5');
  expect(await page.evaluate(() => window.linearQuizMarks)).toEqual(['linear-systems']);
});

test('320px 首屏先呈现短任务，页面无横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/math/uni/linear-systems.html');
  await expect(page.locator('#task-gauss')).toBeVisible();
  const order = await page.evaluate(() => {
    const task = document.querySelector('#task-gauss').getBoundingClientRect();
    const canvas = document.querySelector('#gaussCanvas').getBoundingClientRect();
    const heading = document.querySelector('header h1').getBoundingClientRect();
    const navigation = document.querySelector('.kv-nav').getBoundingClientRect();
    return {taskTop: task.top, canvasTop: canvas.top, width: document.documentElement.scrollWidth, headingBelowNavigation: heading.top >= navigation.bottom};
  });
  expect(order.taskTop).toBeLessThan(order.canvasTop);
  expect(order.width).toBeLessThanOrEqual(320);
  expect(order.headingBelowNavigation).toBe(true);
});
