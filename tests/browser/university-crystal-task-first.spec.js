const {test, expect} = require('@playwright/test');

test('四个晶体主题支持页签键盘导航', async ({page}) => {
  await page.goto('/chemistry/uni/05-crystal.html');
  const tabs = page.getByRole('tablist', {name: '晶体结构主题'}).getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
});

test('晶格类型先预测，选择后更新配位数和 Canvas 摘要', async ({page}) => {
  await page.goto('/chemistry/uni/05-crystal.html');
  const task = page.locator('#task-lattice');
  await expect(task).toBeVisible();
  await task.getByRole('button', {name: '配位数为 8'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '配位数为 12'}).click();
  await expect(task.getByRole('status')).toContainText('面心立方');
  await page.locator('#latticeGrid button').nth(2).click();
  await expect(page.locator('#latticeInfo')).toContainText('面心立方');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /面心立方.*配位数 12/);
});

test('晶体模型选择是具名按钮并反馈离子配位', async ({page}) => {
  await page.goto('/chemistry/uni/05-crystal.html');
  await page.locator('.tab[data-mode="model"]').click();
  const task = page.locator('#task-model');
  await task.getByRole('button', {name: '晶体配位数为 8'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '晶体配位数为 6'}).click();
  await expect(task.getByRole('status')).toContainText('6:6');
  const models = page.locator('#modelGrid button');
  await expect(models).toHaveCount(4);
  await models.nth(1).click();
  await expect(models.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#modelInfo')).toContainText('8:8');
});

test('晶格能短预测和电荷半径滑杆保持同步', async ({page}) => {
  await page.goto('/chemistry/uni/05-crystal.html');
  await page.locator('.tab[data-mode="energy"]').click();
  const task = page.locator('#task-energy');
  await task.getByRole('button', {name: '晶格能减小'}).click();
  await expect(task.getByRole('status')).toContainText('再试');
  await task.getByRole('button', {name: '晶格能增大'}).click();
  await expect(task.getByRole('status')).toContainText('电荷');
  const charge = page.locator('#charge1');
  await expect(charge).toHaveAccessibleName('阳离子电荷');
  await expect(page.locator('#charge2')).toHaveAccessibleName('阴离子电荷');
  await expect(page.locator('#radius1')).toHaveAccessibleName('阳离子半径');
  await expect(page.locator('#radius2')).toHaveAccessibleName('阴离子半径');
  await charge.evaluate(input => { input.value = '3'; input.dispatchEvent(new Event('input', {bubbles: true})); });
  await expect(charge).toHaveAttribute('aria-valuetext', '正 3');
  await expect(page.locator('#charge1Val')).toHaveText('+3');
  await expect(page.locator('#energyResult')).toContainText('相对值');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /晶格能.*电荷/);
});

test('性质预测跟随晶体类型重置并显示正确导电结论', async ({page}) => {
  await page.goto('/chemistry/uni/05-crystal.html');
  await page.locator('.tab[data-mode="predict"]').click();
  const task = page.locator('#task-predict');
  await task.getByRole('button', {name: '固态氯化钠不导电'}).click();
  await expect(task.getByRole('status')).toContainText('熔融态');
  await page.locator('#predictGrid button').nth(3).click();
  await expect(task).toHaveAttribute('data-complete', 'false');
  await expect(task.locator('h4')).toContainText('铜');
  await task.getByRole('button', {name: '铜是良导体'}).click();
  await expect(task.getByRole('status')).toContainText('良导体');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /铜.*良导体/);
});

test('访问四个模式后仅记录一次 05-crystal 进度', async ({page}) => {
  await page.addInitScript(() => { window.crystalProgressMarks = []; });
  await page.goto('/chemistry/uni/05-crystal.html');
  await page.evaluate(() => {
    PageProgress.markDone = key => window.crystalProgressMarks.push(key);
  });
  for (const mode of ['model', 'energy', 'predict']) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
  }
  expect(await page.evaluate(() => window.crystalProgressMarks)).toEqual(['05-crystal']);
  await page.locator('.tab[data-mode="lattice"]').click();
  await expect(page.locator('#done-mark')).toContainText('已完成');
  expect(await page.evaluate(() => window.crystalProgressMarks)).toEqual(['05-crystal']);
});

test('320px 先显示任务和控制，Canvas 无横向溢出且避开固定导航', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto('/chemistry/uni/05-crystal.html');
  const metrics = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    panelTop: document.querySelector('#panel').getBoundingClientRect().top,
    canvasTop: document.querySelector('#mainCanvas').getBoundingClientRect().top,
    taskTop: document.querySelector('#task-lattice').getBoundingClientRect().top,
    headingTop: document.querySelector('header h1').getBoundingClientRect().top,
    navigationBottom: document.querySelector('.kv-nav').getBoundingClientRect().bottom,
    targetHeights: [...document.querySelectorAll('.tab, .task-choice, .crystal-btn, input[type="range"]')].map(control => control.getBoundingClientRect().height)
  }));
  expect(metrics.width).toBeLessThanOrEqual(320);
  expect(metrics.panelTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.taskTop).toBeLessThan(metrics.canvasTop);
  expect(metrics.headingTop).toBeGreaterThanOrEqual(metrics.navigationBottom);
  expect(Math.min(...metrics.targetHeights)).toBeGreaterThanOrEqual(44);
  await page.locator('.tab[data-mode="energy"]').click();
  const sliderHeights = await page.locator('input[type="range"]').evaluateAll(inputs => inputs.map(input => input.getBoundingClientRect().height));
  expect(Math.min(...sliderHeights)).toBeGreaterThanOrEqual(44);
});
