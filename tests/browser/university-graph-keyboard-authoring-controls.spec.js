const {test, expect} = require('@playwright/test');

const topic = '/math/uni/discrete-math.html';

async function openKeyboardGraphEditor(page) {
  await page.goto(topic);
  const editor = page.locator('details.graph-keyboard-controls');
  const summary = editor.locator('summary').first();
  await expect(summary).toHaveText('键盘操作图形');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(editor).toHaveJSProperty('open', true);
  return editor;
}

test('keyboard graph editor adds a visible vertex and preserves focus', async ({page}) => {
  const editor = await openKeyboardGraphEditor(page);
  await expect(editor.getByLabel('选择要移动或删除的顶点')).toBeVisible();
  await expect(editor.getByLabel('连边起点')).toBeVisible();
  await expect(editor.getByLabel('连边终点')).toBeVisible();
  const add = editor.getByRole('button', {name: '添加顶点', exact: true});
  await add.focus();
  await page.keyboard.press('Enter');

  await expect.poll(() => page.evaluate(() => graph.nodes.length)).toBe(6);
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(6);
  await expect(page.locator('#graphActionStatus')).toContainText('已添加顶点');
  await expect(add).toBeFocused();
  await expect.poll(() => page.evaluate(() => graph.nodes.at(-1))).toMatchObject({x: expect.any(Number), y: expect.any(Number)});
});

test('keyboard graph editor connects distinct vertices and rejects duplicate or self edges', async ({page}) => {
  const editor = await openKeyboardGraphEditor(page);
  const clear = page.getByRole('group', {name: '选择预设图'}).getByRole('button', {name: '🗑️ 清空', exact: true});
  await clear.focus();
  await page.keyboard.press('Enter');

  const add = editor.getByRole('button', {name: '添加顶点', exact: true});
  await add.focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(2);

  const from = editor.locator('#graphKeyboardFrom');
  const to = editor.locator('#graphKeyboardTo');
  await from.selectOption('0');
  await to.selectOption('1');
  await expect(from).toHaveValue('0');
  await expect(to).toHaveValue('1');
  const connect = editor.getByRole('button', {name: '连接所选顶点', exact: true});
  await connect.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => graph.edges.length)).toBe(1);
  await expect(page.locator('#graphActionStatus')).toContainText('已连接');
  await expect(connect).toBeFocused();

  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => graph.edges.length)).toBe(1);
  await expect(page.locator('#graphActionStatus')).toContainText('未添加');

  await to.selectOption('0');
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => graph.edges.length)).toBe(1);
  await expect(page.locator('#graphActionStatus')).toContainText('两个不同顶点');

  await page.locator('[data-mode="euler"]').click();
  await expect(page.locator('.stage')).toHaveAttribute('data-keyboard-editor-open', 'false');
  await page.locator('#eulerFind').click();
  await expect(page.locator('#eulerRoute')).toContainText('A → B');
  await expect.poll(() => page.evaluate(() => eulerPath.length)).toBe(2);
  await page.locator('[data-mode="explore"]').click();
  const editorAfterEuler = page.locator('details.graph-keyboard-controls');
  await editorAfterEuler.locator('summary').first().focus();
  await page.keyboard.press('Space');
  const addAfterEuler = editorAfterEuler.getByRole('button', {name: '添加顶点', exact: true});
  await addAfterEuler.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => graph.nodes.length)).toBe(3);
  await expect.poll(() => page.evaluate(() => eulerPath.length)).toBe(0);
});

test('keyboard graph editor deletes a vertex and its incident edges', async ({page}) => {
  const editor = await openKeyboardGraphEditor(page);
  const node = editor.locator('#graphKeyboardNode');
  await node.selectOption('1');
  const remove = editor.getByRole('button', {name: '删除所选顶点', exact: true});
  await remove.focus();
  await page.keyboard.press('Space');

  await expect.poll(() => page.evaluate(() => ({nodes: graph.nodes.length, edges: graph.edges.length})))
    .toEqual({nodes: 4, edges: 6});
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(4);
  await expect(page.locator('#graphActionStatus')).toContainText('已删除顶点');
  await expect(remove).toBeFocused();
  expect(await page.evaluate(() => graph.nodes.map((node, index) => node.id === index))).toEqual([true, true, true, true]);
  expect(await page.evaluate(() => graph.edges.every(edge => edge.a < graph.nodes.length && edge.b < graph.nodes.length))).toBe(true);
});

test('keyboard movement stays inside the visible canvas and keeps focus', async ({page}) => {
  const editor = await openKeyboardGraphEditor(page);
  await editor.locator('#graphKeyboardNode').selectOption('0');
  const coordinatesBefore = await page.evaluate(() => ({x: graph.nodes[0].x, y: graph.nodes[0].y}));
  const right = editor.getByRole('button', {name: '向右移动所选顶点', exact: true});
  await right.focus();
  await page.keyboard.press('Enter');
  await expect(right).toBeFocused();
  await expect.poll(() => page.evaluate(() => graph.nodes[0].x)).toBe(coordinatesBefore.x + 24);

  const up = editor.getByRole('button', {name: '向上移动所选顶点', exact: true});
  await up.focus();
  for (let index = 0; index < 20; index++) await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => graph.nodes[0].y)).toBe(20);
  await expect(up).toBeFocused();
  await expect(page.locator('#graphActionStatus')).toContainText('已移动');
});

test('keyboard editor follows presets and remains usable on narrow viewports', async ({page}) => {
  const editor = await openKeyboardGraphEditor(page);
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await expect(editor).toHaveJSProperty('open', true);
    await expect(page.locator('.panel')).toHaveCSS('overflow-y', 'visible');
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)))
      .toBeLessThanOrEqual(width);
    const actions = editor.getByRole('button');
    const count = await actions.count();
    expect(count).toBeGreaterThanOrEqual(7);
    for (let index = 0; index < count; index++) {
      await expect(actions.nth(index)).toBeVisible();
      expect(await actions.nth(index).evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    }
    if (width === 320 && test.info().project.name === 'desktop') {
      await page.screenshot({path: 'test-results/graph-keyboard-controls-320.png', fullPage: true});
    }
  }

  const freePosition = await page.evaluate(() => freeGraphNodePosition());
  expect(freePosition).not.toBeNull();
  const canvasBox = await page.locator('#cv').boundingBox();
  const canvasDimensions = await page.locator('#cv').evaluate(canvas => ({width: canvas.width, height: canvas.height}));
  await page.locator('#cv').click({
    position: {
      x: freePosition.x / canvasDimensions.width * canvasBox.width,
      y: freePosition.y / canvasDimensions.height * canvasBox.height,
    },
  });
  await expect.poll(() => page.evaluate(() => graph.nodes.length)).toBe(6);
  await expect(editor).toHaveJSProperty('open', true);
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(6);

  const petersen = page.getByRole('group', {name: '选择预设图'}).getByRole('button', {name: 'Petersen图', exact: true});
  await petersen.focus();
  await page.keyboard.press('Enter');
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(10);
  await expect(editor.locator('#graphKeyboardFrom option')).toHaveCount(10);
  await expect(editor.locator('#graphKeyboardTo option')).toHaveCount(10);

  const clear = page.getByRole('group', {name: '选择预设图'}).getByRole('button', {name: '🗑️ 清空', exact: true});
  await clear.focus();
  await page.keyboard.press('Enter');
  await expect(editor.locator('#graphKeyboardNode option')).toHaveCount(0);
  await expect(editor.getByRole('button', {name: '删除所选顶点', exact: true})).toBeDisabled();
  await expect(editor.getByRole('button', {name: '连接所选顶点', exact: true})).toBeDisabled();
});
