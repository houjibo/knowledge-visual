const {test, expect} = require('@playwright/test');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {startReleaseServer} = require('./release-server');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/exponential-log.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/exponential-log.html';

async function openGraph(page, url = topic) {
  await page.goto(url);
  await page.getByRole('button', {name: '函数图像'}).click();
  await expect(page.locator('#expBaseStatus')).toContainText('a=2.0');
  await expect(page.locator('#logBaseStatus')).toContainText('a=2.0');
}

async function predict(page, family, direction, point) {
  await page.locator(`#${family}Direction`).selectOption(direction);
  await page.locator(`#${family}Point`).selectOption(point);
  await page.locator(`#${family}Check`).click();
}

test('有效底数 0.5 和 2 的单调方向与特殊点先判断再解释', async ({page}) => {
  await openGraph(page);
  await page.locator('#expBase').fill('0.5');
  await predict(page, 'exp', 'decreasing', 'zero-one');
  await expect(page.locator('#expPredictionFeedback')).toContainText('判断正确');
  await expect(page.locator('#expPredictionFeedback')).toContainText('a^0=1');
  await expect(page.locator('#expPredictionFeedback')).toContainText('递减');
  await predict(page, 'log', 'increasing', 'one-zero');
  await expect(page.locator('#logPredictionFeedback')).toContainText('判断正确');
  await expect(page.locator('#logPredictionFeedback')).toContainText('反函数');
  await page.locator('#logBase').fill('0.5');
  await expect(page.locator('#logPredictionFeedback')).toBeHidden();
  await expect(page.locator('#logDirection')).toHaveValue('');
  await predict(page, 'log', 'decreasing', 'one-zero');
  await expect(page.locator('#logPredictionFeedback')).toContainText('logₐ(1)=0');
  await expect(page.locator('#logPredictionFeedback')).toContainText('递减');
});

test('底数一停止目标曲线和特殊点，并解释两种退化边界', async ({page}) => {
  await openGraph(page);
  await page.evaluate(() => {
    window.__targetStrokes = [];
    window.__specialArcs = [];
    const stroke = CanvasRenderingContext2D.prototype.stroke;
    const arc = CanvasRenderingContext2D.prototype.arc;
    CanvasRenderingContext2D.prototype.stroke = function (...args) {
      if (['expCanvas', 'logCanvas'].includes(this.canvas.id)) window.__targetStrokes.push([this.canvas.id, this.strokeStyle]);
      return stroke.apply(this, args);
    };
    CanvasRenderingContext2D.prototype.arc = function (...args) {
      if (['expCanvas', 'logCanvas'].includes(this.canvas.id)) window.__specialArcs.push(this.canvas.id);
      return arc.apply(this, args);
    };
  });
  await page.locator('#expBase').fill('1');
  await page.locator('#logBase').fill('1');
  await expect(page.locator('#expBaseStatus')).toContainText('1^x=1 是常数式');
  await expect(page.locator('#logBaseStatus')).toContainText('log₁(x) 无定义');
  await expect(page.locator('#expTargetLegend')).toBeHidden();
  await expect(page.locator('#logTargetLegend')).toBeHidden();
  const strokes = await page.evaluate(() => ({strokes: window.__targetStrokes, arcs: window.__specialArcs}));
  expect(strokes.strokes).not.toContainEqual(['expCanvas', '#00d4ff']);
  expect(strokes.strokes).not.toContainEqual(['logCanvas', '#7b2ff7']);
  expect(strokes.arcs).toEqual([]);
  await predict(page, 'exp', 'invalid', 'none');
  await predict(page, 'log', 'invalid', 'none');
  await expect(page.locator('#expPredictionFeedback')).toContainText('判断正确');
  await expect(page.locator('#logPredictionFeedback')).toContainText('判断正确');
});

test('对数参考曲线从首个有效采样点起笔', async ({page}) => {
  await openGraph(page);
  await page.evaluate(() => {
    window.__referenceOps = [];
    const move = CanvasRenderingContext2D.prototype.moveTo;
    const line = CanvasRenderingContext2D.prototype.lineTo;
    for (const [name, original] of [['moveTo', move], ['lineTo', line]]) {
      CanvasRenderingContext2D.prototype[name] = function (...args) {
        if (this.canvas.id === 'logCanvas' && this.getLineDash().length) window.__referenceOps.push(name);
        return original.apply(this, args);
      };
    }
  });
  await page.locator('#logBase').fill('0.5');
  const ops = await page.evaluate(() => window.__referenceOps);
  expect(ops[0]).toBe('moveTo');
  expect(ops).toContain('lineTo');
});

test('320px 缺项、错误、答案修改和键盘提交', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await openGraph(page);
  await page.locator('#expCheck').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#expPredictionFeedback')).toContainText('请先预测');
  await predict(page, 'exp', 'decreasing', 'one-zero');
  await expect(page.locator('#expPredictionFeedback')).toContainText('请核对单调方向、特殊点');
  await page.locator('#expDirection').selectOption('increasing');
  await expect(page.locator('#expPredictionFeedback')).toBeHidden();
  await page.locator('#expPoint').selectOption('zero-one');
  await page.locator('#expCheck').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#expPredictionFeedback')).toContainText('判断正确');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => {
    const parent = document.querySelector('.base-prediction').getBoundingClientRect();
    const input = document.querySelector('#expDirection').getBoundingClientRect();
    return input.left >= parent.left && input.right <= parent.right;
  })).toBe(true);
});

test('文件直开与发布子路径加载底数模型', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '公网由情境测试验证');
  const release = await startReleaseServer();
  try {
    for (const url of [
      pathToFileURL(resolve(__dirname, '../../math/high/exponential-log.html')).href,
      new URL('math/high/exponential-log.html', release.base).href
    ]) {
      await openGraph(page, url);
      await page.locator('#logBase').fill('1');
      await predict(page, 'log', 'invalid', 'none');
      await expect(page.locator('#logPredictionFeedback')).toContainText('判断正确');
    }
  } finally { await release.close(); }
});
