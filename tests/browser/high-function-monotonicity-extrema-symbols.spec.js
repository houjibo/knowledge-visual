const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/function.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/function.html';
const real = {incStart: '0', incStartClosed: 'no', incEnd: '3', incEndClosed: 'yes', incRelation: 'lt',
  decStart: '3', decStartClosed: 'yes', decEnd: '6', decEndClosed: 'no', decRelation: 'gt',
  maxValue: '9', maxAt: '3', maxRelation: 'le', minStatus: 'none',
  lowerValue: '0', lowerRelation: 'gt', minWhere: 'none'};
const extended = {...real, incStartClosed: 'yes', decEndClosed: 'yes',
  minStatus: 'attained', lowerRelation: 'ge', minWhere: 'both'};

async function fillAnswer(page, answer) {
  for (const [field, value] of Object.entries(answer)) {
    const input = page.locator(`[data-monotonic-field="${field}"]`);
    if (['incStartClosed', 'incEndClosed', 'incRelation', 'decStartClosed',
      'decEndClosed', 'decRelation', 'maxRelation', 'minStatus', 'lowerRelation', 'minWhere'].includes(field)) await input.selectOption(value);
    else await input.fill(value);
  }
}

test('实际矩形：开放端点、全称关系和无最小值', async ({page}) => {
  await page.goto(topic);
  await page.getByRole('button', {name: '性质判定'}).click();
  await page.locator('#monotonic-probe').focus();
  await page.keyboard.press('Home');
  await expect(page.locator('#monotonic-probe-output')).toContainText('不属于 (0,6)');
  const endpoint = await page.locator('#monotonic-canvas').evaluate(canvas =>
    Array.from(canvas.getContext('2d').getImageData(50, 220, 1, 1).data.slice(0, 3)));
  expect(endpoint).toEqual([17, 27, 54]);
  await fillAnswer(page, {...real, minStatus: 'attained'});
  await page.locator('#monotonic-check').click();
  await expect(page.locator('#monotonic-feedback')).toContainText('0 不属于实际矩形的值域');
  await page.locator('[data-monotonic-field="minStatus"]').selectOption('none');
  await expect(page.locator('#monotonic-feedback')).toBeHidden();
  await page.locator('#monotonic-check').click();
  await expect(page.locator('#monotonic-feedback')).toContainText('表达正确');
  await expect(page.locator('#monotonic-feedback')).toContainText('∀x₁,x₂∈(0,3]');
  await expect(page.locator('#monotonic-feedback')).toContainText('∀x∈(0,6)，A(x)≤A(3)=9 且 A(x)>0');
  await expect(page.locator('#monotonic-feedback')).toContainText('没有最小值');
});

test('数学扩展：320px 键盘操作、实心端点和双端最小值', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  await page.getByRole('button', {name: '性质判定'}).click();
  await page.locator('#monotonic-mode').selectOption('extended');
  await page.locator('#monotonic-probe').focus();
  await page.keyboard.press('End');
  await expect(page.locator('#monotonic-probe-output')).toContainText('面积 0 平方米');
  await expect(page.locator('#monotonic-probe-output')).toContainText('退化形状');
  const endpoint = await page.locator('#monotonic-canvas').evaluate(canvas =>
    Array.from(canvas.getContext('2d').getImageData(370, 220, 1, 1).data.slice(0, 3)));
  expect(endpoint).toEqual([56, 189, 248]);
  await fillAnswer(page, extended);
  await page.locator('#monotonic-check').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#monotonic-feedback')).toContainText('表达正确');
  await expect(page.locator('#monotonic-feedback')).toContainText('∀x∈[0,6]，A(x)≤A(3)=9 且 A(x)≥0');
  await expect(page.locator('#monotonic-feedback')).toContainText('x=0 和 x=6 时最小值 0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#monotonic-mode').selectOption('real');
  await expect(page.locator('#monotonic-feedback')).toBeHidden();
  await expect(page.locator('[data-monotonic-field="incStart"]')).toHaveValue('');
});

test('文件直开与发布子路径能完成符号表达', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/function.html')).href,
      new URL('math/high/function.html', release.base).href
    ]) {
      await page.goto(url);
      await page.getByRole('button', {name: '性质判定'}).click();
      await fillAnswer(page, real);
      await page.locator('#monotonic-check').click();
      await expect(page.locator('#monotonic-feedback')).toContainText('表达正确');
    }
  } finally { await release.close(); }
});
