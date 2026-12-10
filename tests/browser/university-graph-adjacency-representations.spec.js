const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/discrete-math.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/uni/discrete-math.html';
const matrix = [[0,1,1,0], [1,0,1,0], [1,1,0,0], [0,0,0,0]];
const neighbors = [[1,2], [0,2], [0,1], []];
const tab = page => page.getByRole('button', {name: '▦ 图的表示', exact: true});
const cell = (page, a, b) => page.locator(`#adjCell-${a}-${b}`);
async function open(page, url = topic) { await page.goto(url); await tab(page).click(); }
async function load(page, key = 'triangle-isolate') { await page.locator('#adjExample').selectOption(key); await page.locator('#adjLoad').click(); }
async function setCell(page, a, b, value) {
  for (let attempt = 0; attempt < 3 && await cell(page, a, b).textContent() !== String(value); attempt++) await cell(page, a, b).click();
  await expect(cell(page, a, b)).toHaveText(String(value));
}
async function fillMatrix(page) {
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) await setCell(page, a, b, matrix[a][b]);
}
async function fillLists(page) {
  for (let a = 0; a < 4; a++) {
    for (const b of neighbors[a]) await page.locator(`#adjNeighbor-${a}-${b}`).check();
    await page.locator(`#adjConfirm-${a}`).click();
  }
}

test('matrix task requires explicit entries and diagnoses missing, wrong and correct separately', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await open(page); await load(page);
  await expect(page.locator('#adjOrder')).toHaveText('顶点顺序：A、B、C、D。');
  await expect(page.locator('#adjEdges')).toHaveText('当前边：A—B、A—C、B—C；每条无向边只列一次。');
  await expect(page.locator('#infoBar')).toContainText('顶点 4 · 边 3 · 两向邻接记录 6');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'incomplete');
  await expect(page.locator('#adjStatus')).toContainText('16 项未填');
  await cell(page, 0, 1).click(); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toContainText('15 项未填'); await expect(page.locator('#adjStatus')).toContainText('A 行 B 列应为 1');
  await fillMatrix(page); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await expect(page.locator('#adjStatus')).toContainText('本次矩阵填写与当前图全部对应');
  await cell(page, 0, 0).click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'idle');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'wrong');
  await expect(page.locator('#adjStatus')).toContainText('A 行 A 列应为 0');
  expect(errors).toEqual([]);
});

test('neighbor rows distinguish unconfirmed from an explicitly empty isolate and reject a self-neighbor', async ({page}) => {
  await open(page); await load(page); await page.locator('#adjTask').selectOption('lists');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toContainText('4 行未确认');
  await page.locator('#adjConfirm-3').click(); await expect(page.locator('#adjRowStatus-3')).toHaveText('已确认：空集');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toContainText('3 行未确认');
  await fillLists(page); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('#adjNeighbor-0-0').check(); await expect(page.locator('#adjConfirm-0')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toContainText('1 行未确认');
  await page.locator('#adjConfirm-0').click(); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'wrong'); await expect(page.locator('#adjStatus')).toContainText('多选：A');
  await page.locator('#adjNeighbor-0-0').uncheck(); await page.locator('#adjConfirm-0').click(); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
});

test('native single-edge changes update the actual graph and both symmetric incidences, clearing old answers', async ({page}) => {
  await open(page); await load(page); await fillMatrix(page); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('#adjEdgeA').selectOption('0'); await page.locator('#adjEdgeB').selectOption('3'); await page.locator('#adjToggleEdge').click();
  await expect(page.locator('#adjToggleEdge')).toBeFocused();
  await expect(page.locator('#infoBar')).toContainText('顶点 4 · 边 4 · 两向邻接记录 8');
  await expect(page.locator('#adjEdges')).toContainText('A—D');
  expect(await page.evaluate(() => graph.edges.filter(edge => edge.a === 0 && edge.b === 3 || edge.a === 3 && edge.b === 0).length)).toBe(1);
  await expect(cell(page, 0, 1)).toHaveText('?'); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'idle');
  await expect(page.locator('#adjEdgeDetails')).toContainText('矩阵 A 行 D 列 0→1');
  await expect(page.locator('#adjEdgeDetails')).toContainText('矩阵 D 行 A 列 0→1');
  await expect(page.locator('#adjReferenceLists li').nth(3)).toHaveText('D：A');
  await page.locator('#adjToggleEdge').click();
  await expect(page.locator('#infoBar')).toContainText('顶点 4 · 边 3 · 两向邻接记录 6');
  await expect(page.locator('#adjEdgeDetails')).toContainText('A—D 已删除');
  await expect(page.locator('#adjReferenceLists li').nth(3)).toHaveText('D：空集');
  await page.locator('#adjEdgeB').selectOption('0'); await page.locator('#adjToggleEdge').click();
  await expect(page.locator('#adjStatus')).toContainText('请选择两个不同');
  expect(await page.evaluate(() => graph.edges.length)).toBe(3);
});

test('reference viewing never fills answers or writes a completion record', async ({page}) => {
  await open(page); await load(page); const before = await page.evaluate(() => JSON.stringify({...localStorage}));
  await page.locator('#adjReveal').click(); await expect(page.locator('#adjReference')).toBeVisible();
  await expect(page.locator('#adjReferenceLists li')).toHaveText(['A：B、C', 'B：A、C', 'C：A、B', 'D：空集']);
  expect(await page.locator('button[id^="adjCell-"]').allTextContents()).toEqual(Array(16).fill('?'));
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'incomplete');
  await fillMatrix(page); await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('#adjTask').selectOption('lists'); await expect(page.locator('#adjReference')).toBeHidden();
  await fillLists(page); await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('#adjReset').click(); await expect(page.locator('#adjReset')).toBeFocused();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'idle');
  expect(await page.evaluate(() => JSON.stringify({...localStorage}))).toBe(before);
});

test('first BFS entry and other unchanged modes preserve answers without confusing algorithm state', async ({page}) => {
  await open(page); await load(page); await fillMatrix(page); await page.locator('#adjCheck').click();
  for (const mode of ['bfs', 'euler', 'tree']) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
    if (mode === 'bfs') { await page.locator('#bfsRun').click(); await page.locator('#bfsStepBtn').click(); await expect(page.locator('#bfsQueue')).toHaveText('B → C'); }
    if (mode === 'euler') { await page.locator('#eulerFind').click(); await expect(page.locator('#eulerRoute')).toContainText('A'); }
    await tab(page).click(); await expect(cell(page, 0, 1)).toHaveText('1');
    await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  }
});

async function point(page, x, y) {
  const cv = page.locator('#cv'); await cv.scrollIntoViewIfNeeded(); const box = await cv.boundingBox();
  const position = {x: box.x + x * box.width / 720, y: box.y + y * box.height / 600};
  expect(await cv.evaluate((canvas, p) => document.elementFromPoint(p.x, p.y) === canvas, position)).toBe(true);
  await page.mouse.click(position.x, position.y);
}

test('native add then delete while away invalidates even when the final topology is the original graph', async ({page}) => {
  await open(page); await load(page); await fillMatrix(page); await page.locator('#adjCheck').click();
  await page.locator('.tab[data-mode="explore"]').click(); await page.locator('[data-em="add"]').click(); await point(page, 70, 70);
  expect(await page.evaluate(() => graph.nodes.length)).toBe(5);
  await page.locator('[data-em="delete"]').click(); await point(page, 70, 70);
  expect(await page.evaluate(() => [graph.nodes.length, graph.edges.length])).toEqual([4, 3]);
  await tab(page).click(); expect(await page.locator('button[id^="adjCell-"]').allTextContents()).toEqual(Array(16).fill('?'));
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'idle');
  await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toContainText('16 项未填');
});

test('actual coordinate movement preserves the same representation answer', async ({page}) => {
  await open(page); await load(page); await fillMatrix(page); await page.locator('#adjCheck').click();
  await page.locator('.tab[data-mode="explore"]').click(); await page.locator('[data-em="move"]').click();
  const cv = page.locator('#cv'); await cv.scrollIntoViewIfNeeded(); const box = await cv.boundingBox();
  await page.mouse.move(box.x + 200 * box.width / 720, box.y + 160 * box.height / 600); await page.mouse.down();
  await page.mouse.move(box.x + 225 * box.width / 720, box.y + 185 * box.height / 600); await page.mouse.up();
  const position = await page.evaluate(() => ({x: graph.nodes[0].x, y: graph.nodes[0].y}));
  expect(position.x - 200).toBeGreaterThan(15); expect(position.y - 160).toBeGreaterThan(15);
  await tab(page).click(); await expect(cell(page, 0, 1)).toHaveText('1'); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
});

for (const source of ['explore', 'euler', 'hamilton', 'tree', 'bfs', 'adjacency']) {
  test(`new graph from ${source} clears old answers, including an isomorphic reload`, async ({page}) => {
    await open(page); await load(page, 'diamond'); await cell(page, 0, 0).click();
    if (source === 'explore') { await page.locator('.tab[data-mode="explore"]').click(); await page.locator('[data-preset="complete5"]').click(); }
    if (source === 'euler') { await page.locator('.tab[data-mode="euler"]').click(); await page.locator('#eulerExample').selectOption('cycle'); await page.locator('#eulerLoad').click(); }
    if (source === 'hamilton') { await page.locator('.tab[data-mode="hamilton"]').click(); await page.locator('#hamPresetK5').click(); }
    if (source === 'tree') { await page.locator('.tab[data-mode="tree"]').click(); await page.locator('#treePreset').click(); }
    if (source === 'bfs') { await page.locator('.tab[data-mode="bfs"]').click(); await page.locator('#bfsExample').selectOption('diamond'); await page.locator('#bfsLoad').click(); }
    if (source === 'adjacency') await load(page, 'diamond');
    const expected = source === 'tree' ? [7,12] : source === 'euler' ? [3,3] : ['explore','hamilton'].includes(source) ? [5,10] : [4,4];
    expect(await page.evaluate(() => [graph.nodes.length, graph.edges.length])).toEqual(expected);
    await tab(page).click();
    if (source === 'tree') { await expect(page.locator('#adjStatus')).toContainText('本片填写先限 1—5 点'); await expect(page.locator('#adjCheck')).toBeDisabled(); }
    else expect(await page.locator('button[id^="adjCell-"]').allTextContents()).toEqual(Array(expected[0] ** 2).fill('?'));
    await expect(page.locator('#adjStatus')).not.toHaveAttribute('data-outcome', 'correct');
  });
}

test('empty, singleton and oversized current graphs have distinct honest boundaries', async ({page}) => {
  await open(page); await load(page, 'empty'); await expect(page.locator('#adjStatus')).toContainText('不能用空答案完成');
  await expect(page.locator('#adjCheck')).toBeDisabled(); await expect(page.locator('button[id^="adjCell-"]')).toHaveCount(0);
  await load(page, 'single'); await expect(cell(page, 0, 0)).toHaveText('?');
  await cell(page, 0, 0).click(); await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('#adjTask').selectOption('lists'); await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toContainText('1 行未确认');
  await page.locator('#adjConfirm-0').click(); await page.locator('#adjCheck').click(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
  await page.locator('.tab[data-mode="tree"]').click(); await page.locator('#treePreset').click(); await tab(page).click();
  await expect(page.locator('#adjStatus')).toContainText('当前有 7 个顶点'); await expect(page.locator('#adjCheck')).toBeDisabled();
  await load(page); await expect(page.locator('#adjCheck')).toBeEnabled(); await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'idle');
});

test('native keyboard controls change matrix values and confirm rows while preserving focus', async ({page}) => {
  await page.goto(topic); await tab(page).focus(); await page.keyboard.press('Enter'); await load(page);
  await cell(page, 0, 1).focus(); await page.keyboard.press('Space'); await expect(cell(page, 0, 1)).toHaveText('0'); await expect(cell(page, 0, 1)).toBeFocused();
  await page.keyboard.press('Enter'); await expect(cell(page, 0, 1)).toHaveText('1'); await expect(cell(page, 0, 1)).toBeFocused();
  await page.locator('#adjTask').selectOption('lists'); await page.locator('#adjNeighbor-0-1').focus(); await page.keyboard.press('Space');
  await expect(page.locator('#adjNeighbor-0-1')).toBeChecked(); await expect(page.locator('#adjNeighbor-0-1')).toBeFocused();
  await page.locator('#adjConfirm-0').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#adjConfirm-0')).toBeFocused();
  await expect(page.locator('#adjRowStatus-0')).toHaveText('已确认：B');
  await page.locator('#adjReset').focus(); await page.keyboard.press('Space'); await expect(page.locator('#adjReset')).toBeFocused();
  await expect(page.locator('#adjRowStatus-0')).toHaveText('本行尚未确认。');
});

test('actual taps and 320px matrix scrolling keep both tasks within the viewport', async ({page, isMobile}) => {
  await page.setViewportSize({width:320, height:900}); await open(page); await page.locator('#adjExample').selectOption('chain');
  if (isMobile) await page.locator('#adjLoad').tap(); else await page.locator('#adjLoad').click();
  await expect(page.locator('button[id^="adjCell-"]')).toHaveCount(25);
  await cell(page, 0, 0).focus();
  for (let index = 0; index < 24; index++) await page.keyboard.press('Tab');
  await expect(cell(page, 4, 4)).toBeFocused();
  const visibility = await cell(page, 4, 4).evaluate(button => {
    const box = button.getBoundingClientRect(), region = button.closest('.adj-table-region').getBoundingClientRect(), header = button.closest('tr').querySelector('th').getBoundingClientRect();
    return {left: box.left, right: box.right, regionLeft: region.left, regionRight: region.right, headerLeft: header.left, headerRight: header.right};
  });
  expect(visibility.left).toBeGreaterThanOrEqual(visibility.regionLeft);
  expect(visibility.right).toBeLessThanOrEqual(visibility.regionRight);
  expect(visibility.headerLeft).toBeGreaterThanOrEqual(visibility.regionLeft - 1);
  expect(visibility.headerRight).toBeLessThanOrEqual(visibility.left);
  await page.keyboard.press('Space'); await expect(cell(page, 4, 4)).toHaveText('0');
  for (let index = 0; index < 24; index++) await page.keyboard.press('Shift+Tab');
  await expect(cell(page, 0, 0)).toBeFocused();
  const first = await cell(page, 0, 0).evaluate(button => ({left: button.getBoundingClientRect().left, headerRight: button.closest('tr').querySelector('th').getBoundingClientRect().right}));
  expect(first.left).toBeGreaterThanOrEqual(first.headerRight);
  for (let index = 0; index < 24; index++) await page.keyboard.press('Tab');
  await expect(cell(page, 4, 4)).toBeFocused();
  if (isMobile) await cell(page, 4, 4).tap(); else await cell(page, 4, 4).click();
  await expect(cell(page, 4, 4)).toHaveText('1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#adjTask').selectOption('lists');
  if (isMobile) { await page.locator('label').filter({has: page.locator('#adjNeighbor-4-3')}).tap(); await page.locator('#adjConfirm-4').tap(); }
  else { await page.locator('#adjNeighbor-4-3').check(); await page.locator('#adjConfirm-4').click(); }
  await expect(page.locator('#adjRowStatus-4')).toHaveText('已确认：D');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({width:390, height:844}); await expect(page.locator('#adjRowStatus-4')).toHaveText('已确认：D');
});

for (const script of ['graph-adjacency-model.js', 'graph-adjacency-panel.js']) {
  test(`missing ${script} disables representation work and leaves existing algorithms usable`, async ({page}) => {
    test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '脚本故障注入只核本地');
    await page.route('**/assets/' + script, route => route.abort()); const errors = []; page.on('pageerror', error => errors.push(error.message));
    await open(page); await expect(page.locator('#panelContent')).toContainText('暂不可用');
    if (script.includes('model')) { await expect(page.locator('#adjCheck')).toBeDisabled(); await load(page); await expect(page.locator('#adjCheck')).toBeDisabled(); }
    await page.locator('.tab[data-mode="bfs"]').click(); await page.locator('#bfsExample').selectOption('diamond'); await page.locator('#bfsLoad').click();
    await page.locator('#bfsRun').click(); await page.locator('#bfsStepBtn').click(); await expect(page.locator('#bfsQueue')).toHaveText('B → C');
    await page.locator('.tab[data-mode="euler"]').click(); await page.locator('#eulerExample').selectOption('cycle'); await page.locator('#eulerLoad').click(); await page.locator('#eulerFind').click();
    await expect(page.locator('#eulerRoute')).toContainText('A → B → C → A');
    await page.locator('.tab[data-mode="tree"]').click(); await page.locator('#treePreset').click(); await expect(page.locator('#treeChoices input')).toHaveCount(12);
    expect(errors).toEqual([]);
  });
}

test('file opening loads the new models and accepts a real matrix answer', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '文件直开只核本地');
  await open(page, pathToFileURL(resolve(__dirname, '../../math/uni/discrete-math.html')).href); await load(page); await fillMatrix(page); await page.locator('#adjCheck').click();
  await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct');
});

test('built project subpath contains both new assets and accepts an explicit empty neighbor row', async ({page}, testInfo) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '发布包构建只核本地'); test.skip(testInfo.project.name !== 'desktop', '发布包单次桌面检查');
  const release = await startReleaseServer('graph-adjacency-representations');
  try {
    await open(page, new URL('math/uni/discrete-math.html', release.base).href); await load(page); await page.locator('#adjTask').selectOption('lists'); await fillLists(page); await page.locator('#adjCheck').click();
    await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome', 'correct'); await expect(page.locator('#adjRowStatus-3')).toHaveText('已确认：空集');
  } finally { await release.close(); }
});
