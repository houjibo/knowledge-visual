const {test, expect} = require('@playwright/test');

const url = '/physics/high/interactions.html';

test('模式、分类和分解控件使用具名按钮并暴露当前选择', async ({page}) => {
  await page.goto(url);
  const modes = page.getByRole('group', {name: '相互作用学习模式'});
  await expect(modes).toBeVisible();
  const compose = modes.getByRole('button', {name: /力的合成/});
  await compose.focus();
  await page.keyboard.press('Enter');
  await expect(compose).toHaveAttribute('aria-pressed', 'true');
  await expect(compose).toBeFocused();

  const decompose = modes.getByRole('button', {name: /力的分解/});
  await decompose.click();
  const decomposition = page.getByRole('group', {name: '力的分解方式'});
  const rope = decomposition.getByRole('button', {name: '绳悬挂'});
  await rope.click();
  await expect(rope).toHaveAttribute('aria-pressed', 'true');

  const types = modes.getByRole('button', {name: /力的分类/});
  await types.click();
  const forceTypes = page.getByRole('group', {name: '选择力的类型'});
  const friction = forceTypes.getByRole('button', {name: '摩擦力'});
  await friction.click();
  await expect(friction).toHaveAttribute('aria-pressed', 'true');
  await expect(friction).toBeFocused();
  await decompose.click();
  await expect(rope).toHaveAttribute('aria-pressed', 'true');
  await types.click();
  await expect(friction).toHaveAttribute('aria-pressed', 'true');
});

test('练习选项和上一题下一题均可键盘操作，反馈可被辅助技术读取', async ({page}) => {
  await page.goto(url);
  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: /互动练习/}).click();
  const answers = page.getByRole('group', {name: '第 1 题答案'});
  const first = answers.getByRole('button', {name: /A\. 10N/});
  await first.focus();
  await page.keyboard.press('Space');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(first).toHaveClass(/correct/);
  await expect(page.locator('#quizFb')).toHaveAttribute('role', 'status');
  await expect(page.locator('#quizFb')).toContainText('正确');

  const next = page.getByRole('button', {name: '下一题'});
  await next.click();
  await expect(next).toBeFocused();
  await expect(page.getByRole('group', {name: '第 2 题答案'})).toBeVisible();
});

test('320px 窄屏无横向溢出且可见操作目标至少 44px 高', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);
  const width = await page.evaluate(() => ({scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth}));
  expect(width.scroll).toBeLessThanOrEqual(width.client);
  const modes = page.getByRole('group', {name: '相互作用学习模式'});
  const controlHeights = await modes.getByRole('button').evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(controlHeights.every(height => height >= 44)).toBe(true);
  const forceTypeHeights = await page.getByRole('group', {name: '选择力的类型'}).getByRole('button').evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(forceTypeHeights.every(height => height >= 44)).toBe(true);
  await modes.getByRole('button', {name: /互动练习/}).click();
  const answerHeights = await page.getByRole('group', {name: '第 1 题答案'}).getByRole('button').evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().height));
  expect(answerHeights.every(height => height >= 44)).toBe(true);
  for (const name of ['上一题', '下一题']) {
    await expect(page.getByRole('button', {name})).toHaveCSS('min-height', '44px');
  }
});

test('力图画布有随模式和参数更新的文字等价说明', async ({page}) => {
  await page.goto(url);
  const canvas = page.getByRole('img', {name: /力的分类/});
  await expect(canvas).toHaveAttribute('aria-describedby', 'canvasDescription');
  await expect(page.locator('#canvasDescription')).toHaveText('物块受到竖直向下的重力。');

  const forceTypes = page.getByRole('group', {name: '选择力的类型'});
  for (const [name, description] of [
    ['弹力', /支持力向上，重力向下/],
    ['摩擦力', /推力向右、摩擦力向左/],
    ['拉力', /沿绳指向悬点的拉力/],
  ]) {
    await forceTypes.getByRole('button', {name}).click();
    await expect(page.locator('#canvasDescription')).toContainText(description);
  }

  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: /力的合成/}).click();
  await expect(page.getByRole('img', {name: /力的合成/})).toBeVisible();
  await expect(page.locator('#canvasDescription')).toContainText('夹角 60 度');
  const angle = page.getByRole('slider', {name: /^夹角 θ:?$/});
  await angle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#canvasDescription')).toContainText('夹角 65 度');
  await expect(page.locator('#canvasDescription')).toContainText('合力约为');

  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: /力的分解/}).click();
  await expect(page.locator('#canvasDescription')).toContainText('斜面上的重力分解');
  await page.getByRole('slider', {name: /^角度 θ:?$/}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#canvasDescription')).toContainText('角度 31 度');
  await page.getByRole('group', {name: '力的分解方式'}).getByRole('button', {name: '绳悬挂'}).click();
  await expect(page.locator('#canvasDescription')).toContainText('悬绳方向上的力分解');

  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: /共点力平衡/}).click();
  await expect(page.locator('#canvasDescription')).toContainText('左绳角 45 度，右绳角 45 度');
  await expect(page.locator('#canvasDescription')).toContainText('当前计算状态为 ✅ 平衡');

  await page.getByRole('group', {name: '相互作用学习模式'}).getByRole('button', {name: /互动练习/}).click();
  await expect(page.locator('#canvasDescription')).toContainText('题目、答案选项和作答反馈位于右侧练习面板');
});
