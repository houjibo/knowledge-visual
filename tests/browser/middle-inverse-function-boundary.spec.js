const {test, expect} = require('@playwright/test');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = 'math/middle/inverse-function.html';
const stage = 'math/middle/index.html';
const published = process.env.KV_PUBLISHED_BASE_URL;
const url = file => published ? new URL(file, published.replace(/\/?$/, '/')).href : '/' + file;

async function openLesson(page) {
  await page.goto(url(stage));
  await page.locator('a[href="inverse-function.html"]').first().press('Enter');
  await expect(page).toHaveURL(new RegExp(topic + '$'));
  await page.waitForLoadState('domcontentloaded');
}

async function setCoefficient(slider, k) {
  await slider.focus();
  const current = Number(await slider.inputValue());
  for (let step = 0; step < Math.abs(k - current); step++) {
    await slider.press(k > current ? 'ArrowRight' : 'ArrowLeft');
  }
}

test('正负系数和零分别更新公式、分支和去掉原点的直线', async ({page}) => {
  await openLesson(page);
  const slider = page.getByRole('slider', {name: '反比例系数 k'});
  const formula = page.locator('#formulaDisplay');
  const properties = page.locator('#propertyList');
  for (const k of [1, 0, -1, 0, 10]) {
    await setCoefficient(slider, k);
    if (k === 0) {
      await expect(formula).toHaveText('y = 0（x ≠ 0）');
      await expect(properties).toContainText('原点不在图像上');
      await expect(properties).not.toContainText('图像是双曲线');
      const pixels = await page.locator('#graphCanvas').evaluate(canvas => {
        const ctx = canvas.getContext('2d');
        const pixel = (x, y) => [...ctx.getImageData(x, y, 1, 1).data];
        return {hole: pixel(240, 210), left: pixel(180, 210), right: pixel(300, 210)};
      });
      expect(pixels.hole.slice(0, 3)).toEqual([250, 250, 250]);
      expect(pixels.left).toEqual(pixels.right);
      expect(pixels.left[1]).toBeGreaterThan(pixels.left[0] + 35);
    } else {
      await expect(formula).toHaveText('y = ' + k + '/x（x ≠ 0）');
      await expect(properties).toContainText(k > 0 ? '第一、三象限' : '第二、四象限');
      await expect(properties).toContainText(k > 0 ? '减小' : '增大');
      await expect(properties).not.toContainText('高度为零');
      const colours = await page.locator('#graphCanvas').evaluate((canvas, coefficient) => {
        const ctx = canvas.getContext('2d');
        return [-2, 2].map(x => [...ctx.getImageData(240 + 30 * x, 210 - 30 * coefficient / x, 1, 1).data]);
      }, k);
      for (const [red, green] of colours) {
        if (k > 0) expect(green).toBeGreaterThan(red + 35);
        else expect(red).toBeGreaterThan(green + 35);
      }
    }
  }
});

test('全部 21 个系数在两侧、零分母和往返切换中保持乘积与面积', async ({page}) => {
  await openLesson(page);
  const slider = page.getByRole('slider', {name: '反比例系数 k'});
  await slider.press('Home');
  for (let k = -10; k <= 10; k++) {
    await setCoefficient(slider, k);
    await page.locator('[data-tab=area]').press('Enter');
    for (const x of [-4, -2, 0, 2, 4]) {
      await page.locator('[data-point-x="' + x + '"]').press('Enter');
      await expect(page.locator('#pointX')).toHaveText(x.toFixed(2));
      if (x === 0) {
        await expect(page.locator('#area-heading')).toHaveText('选点结果');
        await expect(page.locator('#pointY')).toHaveText('无定义');
        await expect(page.locator('#pointProduct')).toHaveText('—');
        await expect(page.locator('#areaValue')).toHaveText('无对应点');
        await expect(page.locator('#area-explanation')).toContainText('分母');
      } else {
        await expect(page.locator('#area-heading')).toHaveText('矩形面积');
        await expect(page.locator('#pointY')).toHaveText((k / x || 0).toFixed(2));
        await expect(page.locator('#pointProduct')).toHaveText(k.toFixed(2));
        await expect(page.locator('#areaValue')).toHaveText('|k| = ' + Math.abs(k));
        if (k === 0) await expect(page.locator('#area-explanation')).toContainText('高度为零');
      }
    }
    await page.locator('[data-tab=graph]').press('Enter');
    await expect(slider).toHaveValue(String(k));
  }
});

test('320 像素的整个坐标系可见，按显示坐标取负横坐标并保留旧练习', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await openLesson(page);
  const nav = await page.getByRole('navigation', {name: '站点导航'}).boundingBox();
  const title = await page.getByRole('heading', {level: 1}).boundingBox();
  expect(nav.y + nav.height).toBeLessThanOrEqual(title.y);
  const tickFont = await page.locator('#graphCanvas').evaluate(canvas => {
    const context = canvas.getContext('2d');
    return parseFloat(context.font) * canvas.clientWidth / canvas.width;
  });
  expect(tickFont).toBeGreaterThanOrEqual(10);
  const slider = page.getByRole('slider', {name: '反比例系数 k'});
  await setCoefficient(slider, -6);
  for (const control of ['#graphCanvas', '#kSlider', '#propertyList']) {
    const box = await page.locator(control).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await page.locator('[data-tab=area]').press('Enter');
  const canvas = page.locator('#areaCanvas');
  await canvas.scrollIntoViewIfNeeded();
  const target = await canvas.evaluate(node => ({
    x: node.clientWidth * (240 - 3 * 35) / node.width,
    y: node.clientHeight / 2,
  }));
  await canvas.click({position: target});
  expect(Number(await page.locator('#pointX').innerText())).toBeCloseTo(-3, 1);
  expect(Number(await page.locator('#pointY').innerText())).toBeCloseTo(2, 1);
  await expect(page.locator('#pointProduct')).toHaveText('-6.00');
  await expect(page.locator('#areaValue')).toHaveText('|k| = 6');
  await page.locator('[data-tab=practice]').press('Enter');
  await expect(page.locator('#questionLabel')).toContainText('第 1 题');
  for (const [index, answer] of ['第一、三象限', '第二、四象限', '6', '8', 'y 随 x 增大而减小'].entries()) {
    await page.locator('#optionsGrid').getByRole('button', {name: answer, exact: true}).press('Enter');
    await expect(page.locator('#feedbackText')).toContainText('正确');
    if (index < 4) await page.locator('#nextQuestionBtn').press('Enter');
  }
  await expect(page.locator('#correctCount')).toHaveText('5');
  await expect(page.locator('#totalCount')).toHaveText('5');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-math-progress-v2'))['middle:inverse-function'])).toBeGreaterThan(0);
  await page.locator('[data-tab=area]').press('Enter');
  expect(Number(await page.locator('#pointX').innerText())).toBeCloseTo(-3, 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('反比例函数从直接文件和发布子路径均可选择零分母再恢复', async ({page}) => {
  const server = await startReleaseServer();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    for (const entry of [pathToFileURL(join(__dirname, '../..', stage)).href, new URL(stage, server.base).href]) {
      await page.goto(entry);
      await page.locator('a[href="inverse-function.html"]').first().press('Enter');
      await page.locator('[data-tab=area]').press('Enter');
      await page.locator('[data-point-x="0"]').press('Enter');
      await expect(page.locator('#areaValue')).toHaveText('无对应点');
      await page.locator('[data-point-x="-2"]').press('Enter');
      await expect(page.locator('#pointY')).toHaveText('-3.00');
      await expect(page.locator('#pointProduct')).toHaveText('6.00');
    }
    expect(errors).toEqual([]);
  } finally {
    await server.close();
  }
});

async function fillSelfPlotPoints(page, coefficient) {
  for (const [branch, values] of [['left', [-6, -3, -1]], ['right', [1, 3, 6]]]) {
    for (const [index, x] of values.entries()) {
      await page.locator('#plot-' + branch + '-x-' + (index + 1)).fill(String(x));
      await page.locator('#plot-' + branch + '-y-' + (index + 1)).fill((coefficient / x).toFixed(2));
    }
  }
}

async function enterSelfPlotPointsByKeyboard(page, coefficient) {
  await page.keyboard.press('Tab');
  for (const [branch, values] of [['left', [-6, -3, -1]], ['right', [1, 3, 6]]]) {
    for (const [index, x] of values.entries()) {
      const xField = page.locator('#plot-' + branch + '-x-' + (index + 1));
      const yField = page.locator('#plot-' + branch + '-y-' + (index + 1));
      await expect(xField).toBeFocused();
      await page.keyboard.type(String(x));
      await page.keyboard.press('Tab');
      await expect(yField).toBeFocused();
      await page.keyboard.type((coefficient / x).toFixed(2));
      await page.keyboard.press('Tab');
    }
  }
  const submit = page.locator('#plot-point-form button[type=submit]');
  await expect(submit).toBeFocused();
  await page.keyboard.press('Enter');
}

test('自主描点要求先核对六个点，再分别解释两支趋势', async ({page}) => {
  await openLesson(page);
  await page.locator('[data-tab=plot]').press('Enter');
  const canvas = page.locator('#selfPlotCanvas');
  const summary = page.locator('#plot-summary');
  const trendForm = page.locator('#plot-trend-form');

  for (const coefficient of [6, -6]) {
    await page.locator('#plot-coefficient').selectOption(String(coefficient));
    await fillSelfPlotPoints(page, coefficient);
    await page.locator('#plot-point-form button[type=submit]').press('Enter');
    await expect(summary).toBeVisible();
    await expect(page.locator('#plot-point-list li')).toHaveCount(6);
    await expect(canvas).toHaveAttribute('aria-label', new RegExp('完整曲线尚未显示'));
    await expect(trendForm).toBeVisible();

    const answer = coefficient > 0 ? 'decreasing' : 'increasing';
    await page.locator('#plot-left-trend').selectOption(answer);
    await page.locator('#plot-right-trend').selectOption(answer);
    await trendForm.locator('button[type=submit]').press('Enter');
    await expect(page.locator('#plot-trend-feedback')).toHaveText('判断正确。');
    await expect(page.locator('#plot-trend-explanation')).toContainText(coefficient > 0 ? 'y 减小' : 'y 增大');
    await expect(canvas).toHaveAttribute('aria-label', new RegExp('已显示完整曲线'));
  }
});

test('自主描点的零横坐标、错函数值和重复点聚焦首个错误且不显示曲线', async ({page}) => {
  await openLesson(page);
  await page.locator('[data-tab=plot]').press('Enter');
  await fillSelfPlotPoints(page, 6);
  await page.locator('#plot-left-x-1').fill('0');
  await page.locator('#plot-point-form button[type=submit]').press('Enter');
  await expect(page.locator('#plot-left-x-1')).toBeFocused();
  await expect(page.locator('#plot-left-x-1')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#plot-feedback')).toContainText('不能为 0');
  await expect(page.locator('#plot-summary')).toBeHidden();
  await expect(page.locator('#selfPlotCanvas')).toHaveAttribute('aria-label', new RegExp('完整曲线尚未显示'));

  await page.locator('#plot-left-x-1').fill('-6');
  await page.locator('#plot-left-y-1').fill('1');
  await page.locator('#plot-point-form button[type=submit]').press('Enter');
  await expect(page.locator('#plot-left-y-1')).toBeFocused();
  await expect(page.locator('#plot-feedback')).toContainText('函数值不对');

  await page.locator('#plot-left-y-1').fill('-1');
  await page.locator('#plot-left-x-2').fill('-6');
  await page.locator('#plot-left-y-2').fill('-1');
  await page.locator('#plot-point-form button[type=submit]').press('Enter');
  await expect(page.locator('#plot-left-x-2')).toBeFocused();
  await expect(page.locator('#plot-feedback')).toContainText('互不相同');
  await expect(page.locator('#plot-summary')).toBeHidden();
});

test('自主描点切换系数和重置会清除旧结果，320px 键盘操作不横向溢出', async ({page}) => {
  await page.setViewportSize({width: 320, height: 820});
  await openLesson(page);
  await page.locator('[data-tab=plot]').press('Enter');
  await fillSelfPlotPoints(page, 6);
  await page.locator('#plot-point-form button[type=submit]').press('Enter');
  await expect(page.locator('#plot-summary')).toBeVisible();

  await page.locator('#plot-coefficient').selectOption('-6');
  await expect(page.locator('#plot-coefficient')).toHaveValue('-6');
  await expect(page.locator('#plot-left-x-1')).toHaveValue('-6');
  await expect(page.locator('#plot-left-y-1')).toHaveValue('');
  await expect(page.locator('#plot-summary')).toBeHidden();
  await expect(page.locator('#plot-trend-form')).toBeHidden();
  await page.locator('#plot-coefficient').focus();
  await enterSelfPlotPointsByKeyboard(page, -6);
  await page.keyboard.press('Tab');
  await expect(page.locator('#plot-point-form button[type=reset]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#plot-left-trend')).toBeFocused();
  await page.locator('#plot-left-trend').selectOption('increasing');
  await page.keyboard.press('Tab');
  await expect(page.locator('#plot-right-trend')).toBeFocused();
  await page.locator('#plot-right-trend').selectOption('increasing');
  await page.keyboard.press('Tab');
  await expect(page.locator('#plot-trend-form button[type=submit]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#plot-trend-explanation')).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  for (const selector of ['#plot-coefficient', '#plot-left-x-1', '#plot-right-y-3', '#plot-summary', '#plot-trend-form']) {
    const box = await page.locator(selector).boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  await page.locator('#plot-point-form button[type=reset]').press('Enter');
  await expect(page.locator('#plot-left-x-1')).toHaveValue('');
  await expect(page.locator('#plot-right-y-3')).toHaveValue('');
  await expect(page.locator('#plot-coefficient')).toHaveValue('6');
  await expect(page.locator('#plot-summary')).toBeHidden();
});
