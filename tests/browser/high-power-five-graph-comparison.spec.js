const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/function.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/function.html';

async function openLab(page, url = topic) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.getByRole('button', {name: '图像探索'}).click();
  await expect(page.locator('#power-five-grid .power-five-card')).toHaveCount(5);
  expect(errors).toEqual([]);
}

async function answer(page, domain, parity, trend) {
  await page.locator('#power-five-domain').selectOption(domain);
  await page.locator('#power-five-parity').selectOption(parity);
  await page.locator('#power-five-trend').selectOption(trend);
  await page.locator('#power-five-check').click();
}

test('五图同尺度，倒数两支分离，平方根从原点起', async ({page}) => {
  await openLab(page);
  await expect(page.locator('#power-five-lab')).toContainText('y=x^α');
  await expect(page.locator('#power-five-grid h4')).toHaveText(['y=x', 'y=1/x', 'y=x²', 'y=√x', 'y=x³']);
  expect(await page.locator('#power-five-grid svg').evaluateAll(svgs => svgs.map(svg => svg.getAttribute('viewBox'))))
    .toEqual(Array(5).fill('0 0 240 240'));
  const reciprocal = page.locator('[data-power-case="reciprocal"]');
  await expect(reciprocal.locator('path')).toHaveCount(2);
  const segments = await reciprocal.locator('path').evaluateAll(paths => paths.map(path => path.getAttribute('d')));
  expect(segments.every(d => d.startsWith('M') && !d.includes(' M'))).toBe(true);
  const root = page.locator('[data-power-case="root"]');
  await expect(root.locator('path')).toHaveCount(1);
  expect(await root.locator('path').getAttribute('d')).toMatch(/^M120\.00 120\.00/);
  await expect(root.locator('[data-root-origin]')).toHaveAttribute('cx', '120');
  await expect(root.locator('svg')).toHaveAttribute('role', 'img');
  await expect(page.locator('#power-five-evidence')).toBeHidden();
});

test('五种性质预测逐项反馈，公共输入表显示边界和序关系', async ({page}) => {
  await openLab(page);
  await page.locator('#power-five-check').click();
  await expect(page.locator('#power-five-feedback')).toContainText('请先判断');
  await expect(page.locator('#power-five-evidence')).toBeHidden();
  await answer(page, 'nonzero', 'odd', 'split-decreasing');
  await expect(page.locator('#power-five-feedback')).toContainText('请核对定义域、变化方式');
  await expect(page.locator('#power-five-evidence')).toBeVisible();
  const cases = [
    ['linear', 'all', 'odd', 'all-increasing'],
    ['reciprocal', 'nonzero', 'odd', 'split-decreasing'],
    ['square', 'all', 'even', 'turn-up'],
    ['root', 'nonnegative', 'neither', 'nonnegative-increasing'],
    ['cube', 'all', 'odd', 'all-increasing']
  ];
  for (const [id, domain, parity, trend] of cases) {
    await page.locator('#power-five-case').selectOption(id);
    await expect(page.locator('#power-five-feedback')).toBeHidden();
    await answer(page, domain, parity, trend);
    await expect(page.locator('#power-five-feedback')).toContainText('判断正确');
    await expect(page.locator(`[data-power-case="${id}"]`)).toHaveClass(/selected/);
  }
  await expect(page.locator('#power-five-table-body tr').nth(1).locator('th,td')).toHaveText(['0', '0', '未定义', '0', '0', '0']);
  await expect(page.locator('#power-five-table-body tr').nth(2).locator('th,td')).toHaveText(['1/4', '0.25', '4', '0.0625', '0.5', '0.015625']);
  await expect(page.locator('#power-five-table-body tr').nth(4).locator('th,td')).toHaveText(['2', '2', '0.5', '4', '≈1.414', '8']);
  await expect(page.locator('#power-five-evidence')).toContainText('0<x<1');
  await expect(page.locator('#power-five-evidence')).toContainText('x>1');
  await page.locator('#power-five-parity').selectOption('even');
  await expect(page.locator('#power-five-feedback')).toBeHidden();
  await expect(page.locator('#power-five-evidence')).toBeHidden();
});

test('320px 键盘核对与表格局部滚动', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openLab(page);
  await page.locator('#power-five-case').selectOption('root');
  await page.locator('#power-five-domain').selectOption('nonnegative');
  await page.locator('#power-five-parity').selectOption('neither');
  await page.locator('#power-five-trend').selectOption('nonnegative-increasing');
  await page.locator('#power-five-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#power-five-feedback')).toContainText('判断正确');
  await expect(page.locator('#power-five-feedback')).toContainText('定义域不关于 0 对称');
  await expect(page.locator('#power-five-table-body tr').first()).toContainText('未定义');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const tableWrap = page.locator('.power-five-table-wrap');
  expect(await tableWrap.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  await tableWrap.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => tableWrap.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
});

test('直接打开静态文件和发布子路径', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由交互情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await openLab(page, url);
      await page.locator('#power-five-case').selectOption('reciprocal');
      await answer(page, 'nonzero', 'odd', 'split-decreasing');
      await expect(page.locator('#power-five-feedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
