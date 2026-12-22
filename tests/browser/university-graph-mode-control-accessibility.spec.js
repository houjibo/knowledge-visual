const {test, expect} = require('@playwright/test');

const topic = '/math/uni/discrete-math.html';
const modes = [
  ['explore', '🖱️ 自由建图', '🖱️ 自由建图'],
  ['euler', '🔗 欧拉路径', '🔗 欧拉路径'],
  ['hamilton', '🔄 哈密顿回路', '🔄 哈密顿回路'],
  ['tree', '🌲 树与生成树', '🌲 树与生成树'],
  ['adjacency', '▦ 图的表示', '▦ 图的表示'],
  ['bfs', '🔍 遍历算法', '🔍 广度优先搜索'],
  ['quiz', '🎯 互动练习', '🎯 图论练习'],
];

test('seven graph modes are named native controls with accurate state and keyboard activation', async ({page}) => {
  await page.goto(topic);
  const group = page.getByRole('group', {name: '图论互动模式'});
  await expect(group).toBeVisible();

  const buttons = modes.map(([, name]) => group.getByRole('button', {name, exact: true}));
  await expect(group.getByRole('button')).toHaveCount(modes.length);
  await expect(buttons[0]).toHaveAttribute('aria-pressed', 'true');
  for (const button of buttons.slice(1)) await expect(button).toHaveAttribute('aria-pressed', 'false');

  const progressBefore = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  for (let index = 0; index < modes.length; index++) {
    const [mode, name, title] = modes[index];
    const button = buttons[index];
    await button.focus();
    await page.keyboard.press(index % 2 === 0 ? 'Enter' : 'Space');
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#panelTitle')).toHaveText(title);
    for (let other = 0; other < buttons.length; other++) {
      if (other !== index) await expect(buttons[other]).toHaveAttribute('aria-pressed', 'false');
    }
    await expect(page.locator('.tabs .tab.active')).toHaveAttribute('data-mode', mode);
  }
  expect(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))).toBe(progressBefore);
});

test('mode controls remain inside the viewport at 320px and 390px', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto(topic);
    const group = page.getByRole('group', {name: '图论互动模式'});
    await expect(group).toBeVisible();
    await expect(group.getByRole('button')).toHaveCount(modes.length);
    await expect(page.locator('.tab.active')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)))
      .toBeLessThanOrEqual(width);
  }
});
