const {test, expect} = require('@playwright/test');

const url = '/math/uni/derivative.html';

test('导数定义初态给出有限数值而不是 NaN', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await expect(page.locator('#x0Slider')).toHaveValue('1');
  await expect(page.locator('#dxSlider')).toHaveValue('1.5');
  await expect(page.locator('#dxValue')).toHaveText('1.50');
  await expect(page.locator('.info-grid')).not.toContainText('NaN');
  await expect(page.locator('.info-grid')).toContainText("f'(x₀) = 3.0000");
  expect(errors).toEqual([]);
});

test('五种外层模式以有名称的按钮显示当前选择并支持键盘切换', async ({page}) => {
  await page.goto(url);
  const group = page.getByRole('group', {name: '导数与微分学习模式'});
  await expect(group.getByRole('button')).toHaveCount(5);
  const definition = group.getByRole('button', {name: '📐 导数定义', exact: true});
  const differential = group.getByRole('button', {name: '💧 微分', exact: true});
  await expect(definition).toHaveAttribute('aria-pressed', 'true');
  await differential.focus();
  await page.keyboard.press('Enter');
  await expect(differential).toBeFocused();
  await expect(differential).toHaveAttribute('aria-pressed', 'true');
  await expect(definition).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#panel h3')).toContainText('微分');
});

test('导数图表 Canvas 为五种模式提供并更新文字替代说明', async ({page}) => {
  await page.goto(url);
  const canvas = page.getByRole('img', {name: '导数与微分图表'});
  await expect(canvas).toHaveAttribute('aria-describedby', 'derivativeCanvasDescription');
  const description = page.locator('#derivativeCanvasDescription');
  await expect(description).toContainText('f(x) = x³');
  await expect(description).toContainText('割线斜率');

  const dx = page.getByRole('slider', {name: 'Δx'});
  await dx.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(description).toContainText('Δx = 1.49');

  await page.getByRole('group', {name: '导数与微分学习模式'}).getByRole('button', {name: /公式推导/}).click();
  await expect(description).toContainText('(xⁿ)\' = n·xⁿ⁻¹');
  await expect(description).toContainText('当前第 1/5 步');
  await page.getByRole('button', {name: '下一步 ▶'}).click();
  await expect(description).toContainText('当前第 2/5 步');

  await page.getByRole('group', {name: '导数与微分学习模式'}).getByRole('button', {name: /高阶导数/}).click();
  await expect(description).toContainText('sin(x)');
  await expect(description).toContainText('f\'(x)、f\'\'(x) 曲线');
  await page.getByRole('button', {name: '三阶导数曲线'}).click();
  await expect(description).toContainText('f\'\'\'(x) 曲线');

  await page.getByRole('group', {name: '导数与微分学习模式'}).getByRole('button', {name: '💧 微分', exact: true}).click();
  await expect(description).toContainText('Δy');
  await expect(description).toContainText('dy');

  await page.getByRole('group', {name: '导数与微分学习模式'}).getByRole('button', {name: /互动练习/}).click();
  await expect(description).toContainText('题目和答案选项位于右侧练习面板');
});

test('函数选择使用原生按钮并在重绘后保留焦点和当前样本', async ({page}) => {
  await page.goto(url);
  const group = page.getByRole('group', {name: '选择函数'});
  const cubic = group.getByRole('button', {name: 'x³', exact: true});
  const sine = group.getByRole('button', {name: 'sin(x)', exact: true});
  await expect(group.getByRole('button')).toHaveCount(5);
  await expect(cubic).toHaveAttribute('aria-pressed', 'true');
  await sine.focus();
  await page.keyboard.press('Space');
  await expect(sine).toBeFocused();
  await expect(sine).toHaveAttribute('aria-pressed', 'true');
  await expect(cubic).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#x0Slider')).toHaveValue('1');
  await expect(page.locator('.info-grid')).not.toContainText('NaN');
  const logarithm = group.getByRole('button', {name: 'ln(x)', exact: true});
  await logarithm.focus();
  await page.keyboard.press('Enter');
  await expect(logarithm).toBeFocused();
  const slider = page.locator('#x0Slider');
  await slider.focus();
  await page.keyboard.press('Home');
  for (let index = 0; index < 10; index++) await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('-1');
  await expect(page.locator('#sampleValue')).toHaveText('未定义');
  await expect(page.locator('.info-grid')).not.toContainText('NaN');
});

test('连续调整参数时滑块保留焦点且更新图表读数', async ({page}) => {
  await page.goto(url);
  const progressBefore = await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'));
  const slider = page.locator('#x0Slider');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toBeFocused();
  await expect(slider).toHaveValue('1.1');
  await expect(page.locator('#x0Value')).toHaveText('1.1');
  await expect(page.locator('.info-grid')).not.toContainText('NaN');
  expect(await page.evaluate(() => localStorage.getItem('kv-math-progress-v2'))).toBe(progressBefore);
});

test('动画按钮切换状态而不重建面板并收起解释文字', async ({page}) => {
  await page.goto(url);
  const controls = page.getByRole('group', {name: '导数定义动画控制'});
  const start = controls.getByRole('button', {name: '▶ 动画趋近', exact: true});
  const stop = controls.getByRole('button', {name: '⏸ 暂停', exact: true});
  const details = page.locator('details.definition-explanation');
  await expect(details).not.toHaveAttribute('open');
  await start.focus();
  await page.evaluate(() => { window.animationStartNode = document.querySelector('#animBtn'); });
  const firstFrame = await page.locator('#cv').evaluate(canvas => canvas.toDataURL());
  await page.keyboard.press('Enter');
  await expect(start).toBeFocused();
  await expect(start).toHaveAttribute('aria-pressed', 'true');
  await page.waitForTimeout(350);
  expect(await page.evaluate(() => window.animationStartNode === document.querySelector('#animBtn'))).toBe(true);
  const animatedFrame = await page.locator('#cv').evaluate(canvas => canvas.toDataURL());
  expect(animatedFrame).not.toBe(firstFrame);
  await stop.focus();
  await page.keyboard.press('Space');
  await expect(stop).toBeFocused();
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  await details.locator('summary').focus();
  await page.keyboard.press('Space');
  await expect(details).toHaveJSProperty('open', true);
  await expect(details).toContainText('割线');
  await page.keyboard.press('Enter');
  await expect(details).not.toHaveAttribute('open');
});

test('320px 与 390px 初态无横向溢出，解释内容按需展开', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto(url);
    await expect(page.locator('details.definition-explanation')).toBeVisible();
    await expect(page.locator('details.definition-explanation')).not.toHaveAttribute('open');
    for (const selector of [
      '.tabs .tab',
      '.func-select .func-btn',
      '.mode-switch .mode-btn',
    ]) {
      const buttons = page.locator(selector);
      for (let index = 0; index < await buttons.count(); index++) {
        expect(await buttons.nth(index).evaluate(button => button.getBoundingClientRect().height))
          .toBeGreaterThanOrEqual(44);
      }
    }
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)))
      .toBeLessThanOrEqual(width);
  }
});
