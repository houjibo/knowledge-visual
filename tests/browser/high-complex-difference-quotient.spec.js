const {test, expect} = require('@playwright/test');

const base = process.env.KV_PUBLISHED_BASE_URL;
const lesson = base ? new URL('math/high/complex-numbers.html', base).href : '/math/high/complex-numbers.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
  await page.getByRole('button', {name: /运算可视化/}).press('Enter');
});

async function setComponent(page, label, value) {
  const slider = page.getByRole('slider', {name: label, exact: true});
  await slider.press('Home');
  for (let i = 0; i < (value + 5) * 2; i++) await slider.press('ArrowRight');
  await expect(slider).toHaveValue(String(value));
}

async function answer(page, real, imaginary) {
  await page.getByLabel('结果的实部').fill(real);
  await page.getByLabel('结果的虚部').fill(imaginary);
  await page.getByRole('button', {name: '核对分量'}).press('Enter');
}

const result = page => page.locator('#arithmetic-feedback');
const operation = page => page.getByLabel('所求运算');

test('从第二点到第一点求差，改正相反方向后查看可读的图', async ({page}) => {
  await expect(page.getByRole('heading', {name: '算一算差与商'})).toBeVisible();
  await expect(page.locator('#arithmetic-question')).toContainText('2+1i');
  await expect(page.getByRole('img', {name: /差向量/})).toHaveCount(0);
  await answer(page, '-3', '1');
  await expect(result(page)).toContainText('方向相反');
  await answer(page, '3', '1');
  await expect(result(page)).toContainText('实部已对');
  await answer(page, '6/2', '−1');
  await expect(result(page)).toContainText('3−1i');
  await expect(result(page)).toContainText('从 z₂ 到 z₁');
  const figure = page.getByRole('img', {name: /差向量/});
  await expect(figure).toBeVisible();
  await expect(page.locator('#difference-caption')).toContainText('从 (−1, 2) 到 (2, 1)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('一般分数商按精确值核对，乘回除数，并接住舍入和无效输入', async ({page}) => {
  await operation(page).selectOption('quotient');
  await setComponent(page, 'z₂ 实部', 2);
  await setComponent(page, 'z₂ 虚部', 3);
  await page.getByRole('button', {name: '商无定义'}).press('Enter');
  await expect(result(page)).toContainText('除数非零');
  await answer(page, '1/0', '-4/13');
  await expect(result(page)).toContainText('实部');
  await expect(result(page)).toContainText('分母');
  await answer(page, '0.53846', '-4/13');
  await expect(result(page)).toContainText('虚部已对');
  await answer(page, '14 / 26', '−8/26');
  await expect(result(page)).toContainText('7/13−4/13i');
  await expect(result(page)).toContainText('(7/13−4/13i) × (2+3i) = 2+1i');
  await expect(page.getByRole('img', {name: /差向量/})).toHaveCount(0);
});

test('零分子、纯虚除数和两种零除数各有对应理由', async ({page}) => {
  await operation(page).selectOption('quotient');
  await setComponent(page, 'z₂ 实部', 0);
  await answer(page, '.5', '−1');
  await expect(result(page)).toContainText('乘回');
  await setComponent(page, 'z₂ 虚部', 0);
  await answer(page, '0', '0');
  await expect(result(page)).toContainText('不能得到非零的 z₁');
  await page.getByRole('button', {name: '商无定义'}).press('Enter');
  await expect(result(page)).toContainText('判断正确');
  await setComponent(page, 'z₁ 实部', 0);
  await setComponent(page, 'z₁ 虚部', 0);
  await page.getByRole('button', {name: '商无定义'}).press('Enter');
  await expect(result(page)).toContainText('不能确定唯一的商');
  await setComponent(page, 'z₂ 实部', -0.5);
  await answer(page, '0/2', '−0.0');
  await expect(result(page)).toContainText('(0+0i) × (−0.5+0i) = 0+0i');
});

test('草稿和反馈随运算或操作数更新，切换面板保留同一题，不写十题进度', async ({page}) => {
  await answer(page, '3', '-1');
  await expect(result(page)).toContainText('3−1i');
  await page.getByRole('button', {name: /旋转与缩放/}).press('Enter');
  await page.getByRole('button', {name: /运算可视化/}).press('Enter');
  await expect(result(page)).toContainText('3−1i');
  await page.getByLabel('结果的实部').fill('4');
  await expect(result(page)).not.toContainText('3−1i');
  await expect(page.locator('#difference-figure')).toBeHidden();
  await operation(page).selectOption('quotient');
  await expect(page.getByLabel('结果的实部')).toHaveValue('');
  await answer(page, '0', '-1');
  await expect(result(page)).toContainText('乘回');
  await page.getByRole('button', {name: /复平面/}).press('Enter');
  await setComponent(page, '实部 a', 1.5);
  await page.getByRole('button', {name: /运算可视化/}).press('Enter');
  await expect(page.locator('#arithmetic-question')).toContainText('1.5+1i');
  await expect(result(page)).not.toContainText('乘回');
  await expect(page.getByLabel('结果的虚部')).toHaveValue('');
  await page.getByRole('button', {name: /重置/}).press('Enter');
  await expect(page.locator('#arithmetic-question')).toContainText('2+1i');
  expect(await page.evaluate(() => PageProgress.isDone('complex-numbers'))).toBe(false);
});

test('差图标签随可用宽度保持可读，两点重合时显示零位移', async ({page}) => {
  await expect(page.locator('#addition-plot-label')).toHaveText('加法图　z₁ + z₂');
  await answer(page, '3', '-1');
  const diagram = page.locator('#difference-canvas');
  const metrics = () => diagram.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const pen = el.getContext('2d');
    return {height: rect.height, font: parseFloat(pen.font) * pen.getTransform().a * rect.width / el.width};
  });
  expect((await metrics()).font).toBeGreaterThanOrEqual(13.5);
  await page.setViewportSize({width: 320, height: 760});
  await expect.poll(async () => (await metrics()).font).toBeGreaterThanOrEqual(13.5);
  expect((await metrics()).height).toBeGreaterThanOrEqual(150);
  await setComponent(page, 'z₁ 实部', 5);
  await setComponent(page, 'z₂ 实部', 5);
  await setComponent(page, 'z₂ 虚部', 1);
  await answer(page, '0', '0');
  await expect(result(page)).toContainText('0+0i');
  await expect(page.locator('#difference-caption')).toContainText('从 (5, 1) 到 (5, 1)，两点重合');
  await expect(diagram).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toEqual(320);
});
