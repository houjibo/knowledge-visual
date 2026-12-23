const {test, expect} = require('@playwright/test');

const topic = '/math/uni/discrete-math.html';
const operations = [
  ['add', '➕ 添加节点'],
  ['link', '🔗 连边'],
  ['delete', '🗑️ 删除'],
  ['move', '✋ 移动'],
];
const presets = [
  ['complete5', 'K₅ 完全图', 5, 10],
  ['complete6', 'K₆ 完全图', 6, 15],
  ['cycle6', 'C₆ 环', 6, 6],
  ['petersen', 'Petersen图', 10, 15],
  ['tree', '树', 12, 11],
  ['clear', '🗑️ 清空', 0, 0],
];

test('free-graph operation controls expose one selected mode and preserve focus', async ({page}) => {
  await page.goto(topic);
  const group = page.getByRole('group', {name: '建图操作'});
  await expect(group).toBeVisible();
  await expect(group.getByRole('button')).toHaveCount(operations.length);
  const buttons = operations.map(([, name]) => group.getByRole('button', {name, exact: true}));
  await expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
  for (const button of buttons.slice(1)) await expect(button).toHaveAttribute('aria-pressed', 'false');

  const before = await page.evaluate(() => ({nodes: graph.nodes.length, edges: graph.edges.length}));
  for (let index = 0; index < operations.length; index++) {
    const [mode] = operations[index];
    const button = buttons[index];
    await button.focus();
    await page.keyboard.press(index % 2 === 0 ? 'Enter' : 'Space');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => exploreMode)).toBe(mode);
    for (let other = 0; other < buttons.length; other++) {
      if (other !== index) await expect(buttons[other]).toHaveAttribute('aria-pressed', 'false');
    }
    await expect.poll(() => page.evaluate(() => ({nodes: graph.nodes.length, edges: graph.edges.length}))).toEqual(before);
  }
});

test('graph preset buttons load or clear the expected graph and preserve keyboard focus', async ({page}) => {
  await page.goto(topic);
  const group = page.getByRole('group', {name: '选择预设图'});
  await expect(group).toBeVisible();
  await expect(group.getByRole('button')).toHaveCount(presets.length);

  for (let index = 0; index < presets.length; index++) {
    const [preset, name, nodes, edges] = presets[index];
    const button = group.getByRole('button', {name, exact: true});
    await button.focus();
    await page.keyboard.press(index % 2 === 0 ? 'Enter' : 'Space');
    await expect(button).toBeFocused();
    await expect.poll(() => page.evaluate(() => ({nodes: graph.nodes.length, edges: graph.edges.length})))
      .toEqual({nodes, edges});
    await expect(page.getByRole('status')).toContainText('已替换当前图');
    if (preset === 'clear') await expect.poll(() => page.evaluate(() => graph.nodes.length)).toBe(0);
  }
});

test('authoring operation and preset controls fit narrow viewports', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto(topic);
    for (const groupName of ['建图操作', '选择预设图']) {
      const group = page.getByRole('group', {name: groupName});
      await expect(group).toBeVisible();
      const buttons = group.getByRole('button');
      const count = groupName === '建图操作' ? operations.length : presets.length;
      await expect(buttons).toHaveCount(count);
      for (let index = 0; index < count; index++) {
        await expect(buttons.nth(index)).toBeVisible();
        expect(await buttons.nth(index).evaluate(element => element.getBoundingClientRect().height))
          .toBeGreaterThanOrEqual(44);
      }
    }
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)))
      .toBeLessThanOrEqual(width);
  }
});

test('supplementary graph theory notes stay collapsed until requested', async ({page}) => {
  await page.goto(topic);
  const keyboardEditor = page.locator('details.graph-keyboard-controls');
  const keyboardSummary = keyboardEditor.locator('summary').first();
  await keyboardSummary.focus();
  await page.keyboard.press('Space');
  await expect(keyboardEditor).toHaveJSProperty('open', true);
  const details = page.locator('details.graph-basics');
  await expect(details).toHaveCount(1);
  await expect(details).not.toHaveAttribute('open');
  await expect(details.locator('.graph-basics-content')).toBeHidden();
  const summary = details.locator('summary').first();
  await expect(summary).toHaveText('图论基础（需要时展开）');
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(details).toHaveJSProperty('open', true);
  await expect(details.locator('.graph-basics-content')).toBeVisible();
  await expect(details.locator('.graph-basics-content')).toContainText('握手定理');
  await page.keyboard.press('Enter');
  await expect(details).not.toHaveAttribute('open');
  await expect(details.locator('.graph-basics-content')).toBeHidden();
});
