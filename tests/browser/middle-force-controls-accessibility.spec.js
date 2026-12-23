const {test, expect} = require('@playwright/test');

const url = '/physics/middle/force.html';

test('主题和演示模式可用键盘切换并公开当前选择', async ({page}) => {
  await page.goto(url);
  const topics = page.getByRole('group', {name: '力学习主题'}).getByRole('button');
  await expect(topics).toHaveCount(5);
  await expect(topics.first()).toHaveAttribute('aria-pressed', 'true');

  await topics.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(topics.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#sec-gravity')).toBeVisible();
  await expect(topics.first()).toHaveAttribute('aria-pressed', 'false');

  for (const [topic, groupName] of [
    ['concept', '力的效果演示模式'],
    ['gravity', '重力演示模式'],
    ['elastic', '弹力演示模式'],
    ['friction', '摩擦力演示模式'],
  ]) {
    await page.locator(`.tab[data-tab="${topic}"]`).click();
    const modes = page.getByRole('group', {name: groupName}).getByRole('button');
    await expect(modes).toHaveCount(3);
    await expect(modes.first()).toHaveAttribute('aria-pressed', 'true');
    for (let index = 0; index < await modes.count(); index++) {
      await modes.nth(index).focus();
      await page.keyboard.press(index % 2 ? 'Space' : 'Enter');
      await expect(modes.nth(index)).toHaveAttribute('aria-pressed', 'true');
      await expect(modes.nth((index + 1) % 3)).toHaveAttribute('aria-pressed', 'false');
      await expect(modes.nth(index)).toBeFocused();
    }
  }
});

test('参数滑块有关联标签，练习答案和反馈可读', async ({page}) => {
  await page.goto(url);
  for (const [id, topic] of [
    ['massSlider', 'concept'],
    ['gMassSlider', 'gravity'],
    ['kSlider', 'elastic'],
    ['weightSlider', 'friction'],
    ['roughSlider', 'friction'],
  ]) {
    await page.locator(`.tab[data-tab="${topic}"]`).click();
    await expect(page.locator(`#${id}`)).toHaveAccessibleName(/.+/);
  }
  for (const [id, topic, value, expected] of [
    ['massSlider', 'concept', '#massVal', '10.0 kg'],
    ['gMassSlider', 'gravity', '#gMassVal', '5.0 kg'],
    ['kSlider', 'elastic', '#kVal', '200 N/m'],
    ['weightSlider', 'friction', '#weightVal', '10 kg'],
    ['roughSlider', 'friction', '#roughVal', 'μ=0.8'],
  ]) {
    await page.locator(`.tab[data-tab="${topic}"]`).click();
    const slider = page.locator(`#${id}`);
    await slider.focus();
    await page.keyboard.press('End');
    await expect(page.locator(value)).toHaveText(expected);
  }

  const topics = page.getByRole('group', {name: '力学习主题'});
  await topics.getByRole('button', {name: /互动练习/}).click();
  const answers = page.getByRole('group', {name: '第 1 题答案'});
  const first = answers.getByRole('button').first();
  await first.focus();
  await page.keyboard.press('Space');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(first).toHaveClass(/wrong/);
  await expect(answers.getByRole('button').nth(1)).toHaveClass(/correct/);
  await expect(page.locator('#quizFeedback')).toHaveAttribute('role', 'status');
  await expect(page.locator('#quizFeedback')).toContainText('正确答案');
  await expect(page.locator('#btnNext')).toHaveCSS('min-height', '44px');
});

test('重复答对同一题不能完成课程，五道不同题答对后才记录', async ({page}) => {
  await page.addInitScript(() => localStorage.removeItem('kv-physics-middle-progress'));
  await page.goto(url);
  await page.locator('.tab[data-tab="quiz"]').click();
  const answers = page.getByRole('group', {name: '第 1 题答案'});
  for (let attempt = 0; attempt < 5; attempt++) {
    await answers.getByRole('button').nth(1).click();
    if (attempt < 4) {
      await page.locator('#btnNext').click();
      await page.locator('#btnPrev').click();
    }
  }
  expect(await page.evaluate(() => PageProgress.isDone('force'))).toBe(false);

  for (const [question, answerIndex] of [[2, 1], [3, 1], [4, 2], [5, 2]]) {
    await page.locator('#btnNext').click();
    await page.getByRole('group', {name: `第 ${question} 题答案`}).getByRole('button').nth(answerIndex).click();
  }
  expect(await page.evaluate(() => PageProgress.isDone('force'))).toBe(true);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-physics-middle-progress') || '{}').force)).toBeTruthy();
});

test('画布支持方向键、鼠标和触屏指针操作', async ({page}, testInfo) => {
  await page.goto(url);
  await page.locator('.tab[data-tab="concept"]').click();
  const canvas = page.locator('#mainCanvas');
  await page.locator('#sec-concept .mode-btn[data-mode="drag"]').focus();
  await page.keyboard.press('Enter');

  await canvas.focus();
  const initialX = await page.evaluate(() => forceState.x);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.evaluate(() => forceState.x)).toBeGreaterThan(initialX);

  const box = await canvas.boundingBox();
  const scaleX = box.width / 800;
  const scaleY = box.height / 500;
  await page.mouse.move(box.x + 400 * scaleX, box.y + 250 * scaleY);
  await page.mouse.down();
  await page.mouse.move(box.x + 470 * scaleX, box.y + 250 * scaleY);
  await page.mouse.up();
  await expect.poll(() => page.evaluate(() => forceState.x)).toBeGreaterThan(initialX + 50);

  await page.evaluate(() => {
    const target = document.querySelector('#mainCanvas');
    const rect = target.getBoundingClientRect();
    const startX = forceState.x;
    const startY = forceState.y;
    const pointer = (type, x, y) => target.dispatchEvent(new PointerEvent(type, {
      bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true,
      clientX: rect.left + x * rect.width / 800, clientY: rect.top + y * rect.height / 500,
    }));
    pointer('pointerdown', startX, startY);
    pointer('pointermove', startX + 30, startY);
    pointer('pointerup', startX + 30, startY);
  });
  await expect.poll(() => page.evaluate(() => forceState.x)).toBeGreaterThan(initialX + 69);
  await page.locator('#btnReset').click();
  await expect.poll(() => page.evaluate(() => forceState.x)).toBe(400);

  await page.locator('#sec-concept .mode-btn[data-mode="push"]').click();
  if (testInfo.project.name === 'mobile') {
    await canvas.scrollIntoViewIfNeeded();
    const box = await canvas.boundingBox();
    await page.touchscreen.tap(box.x + box.width * 430 / 800, box.y + box.height / 2);
    await expect.poll(() => page.evaluate(() => forceState.x)).toBeGreaterThan(400);
    await page.locator('#btnReset').click();
  }
  await canvas.focus();
  const beforePush = await page.evaluate(() => forceState.x);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.evaluate(() => forceState.x)).toBeGreaterThan(beforePush);

  await page.locator('#sec-concept .mode-btn[data-mode="squeeze"]').click();
  await canvas.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => page.evaluate(() => forceState.deform)).toBeGreaterThan(0);

  await page.locator('.tab[data-tab="elastic"]').click();
  await page.locator('#sec-elastic .mode-btn[data-mode="spring"]').click();
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => page.evaluate(() => elasticState.stretch)).toBeGreaterThan(0);
  await page.locator('#sec-elastic .mode-btn[data-mode="compress"]').click();
  await canvas.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => page.evaluate(() => elasticState.stretch)).toBeLessThan(0);
});

test('320px 页面不横向溢出且按钮触控目标至少 44px', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const dimensions = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client);
  const topics = page.getByRole('group', {name: '力学习主题'}).getByRole('button');
  const heights = await topics.evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(heights.every(height => height >= 44)).toBe(true);
  await page.locator('.tab[data-tab="concept"]').click();
  const modeHeights = await page.getByRole('group', {name: '力的效果演示模式'}).getByRole('button')
    .evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(modeHeights.every(height => height >= 44)).toBe(true);
});
