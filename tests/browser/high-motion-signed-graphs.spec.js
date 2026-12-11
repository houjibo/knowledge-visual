const {test, expect} = require('@playwright/test');

const base = process.env.KV_PUBLISHED_BASE_URL;
const lesson = base ? new URL('physics/high/motion.html', base).href : '/physics/high/motion.html';

async function setSlider(page, id, value) {
  const input = page.locator('#' + id);
  const steps = await input.evaluate((el, next) => Math.round((next - Number(el.min)) / Number(el.step)), value);
  await input.press('Home');
  for (let i = 0; i < steps; i++) await input.press('ArrowRight');
  await expect(input).toHaveValue(String(value));
}

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
});

test('深入图的三个旁注及末态跟随真实输入', async ({page}) => {
  await page.getByRole('button', {name: '📈 v-t 图像'}).press('Enter');
  await setSlider(page, 'vtv0', 2);
  await setSlider(page, 'vta', -1);
  await setSlider(page, 'vtt', 5);
  await expect(page.locator('#vtEnd')).toHaveText('-3.0 m/s');
  await expect(page.locator('#vtDisp')).toHaveText('-2.5 m');
  await expect(page.locator('#vtv0V')).toHaveText('2.0');
  await expect(page.locator('#vtaV')).toHaveText('-1.0');
  await expect(page.locator('#vttV')).toHaveText('5.0');
});

async function ordinary(page, kind, v, a) {
  await page.getByRole('button', {name: '📊 运动图像'}).press('Enter');
  await page.getByRole('button', {name: kind === 'xt' ? 'x–t 图' : 'v–t 图', exact: true}).press('Space');
  await setSlider(page, 'gv0', v); await setSlider(page, 'ga', a);
}

// Locate the actual zero axis in the painted image, independent of the app's transforms.
async function readInk(page, kind, times) {
  return page.locator('#cv').evaluate((canvas, {kind, times}) => {
    const {width, height} = canvas;
    const data = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    const matches = (x, y, rgb) => {
      const offset = 4 * (y*width + x);
      return rgb.every((channel, i) => Math.abs(data[offset+i] - channel) < 8);
    };
    const axis = [148,163,184], curve = kind === 'xt' ? [16,185,129] : [96,165,250];
    let longest = 0, zero = 0, left = 0, right = 0, positivePixels = 0, negativePixels = 0;
    const vertical = new Uint16Array(width);
    let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let y = 0; y < height; y++) {
      let count = 0, last = 0;
      for (let x = 0; x < width; x++) {
        if (matches(x,y,axis)) { count++; vertical[x]++; last = x; }
        if (matches(x,y,[18,68,62])) positivePixels++;
        if (matches(x,y,[85,49,44])) negativePixels++;
        if (matches(x,y,[251,113,133])) { n++; sx+=x; sy+=y; sxx+=x*x; sxy+=x*y; }
      }
      if (count > longest) { longest=count; zero=y; right=last; }
    }
    left = vertical.indexOf(Math.max(...vertical));
    const samples = times.map(t => {
      const x = Math.round(left + (right-left)*t/8);
      const ys = [];
      for (let y = 0; y < height; y++) if (matches(x,y,curve)) ys.push(y);
      return {x, y: ys.length ? (ys[0]+ys[ys.length-1])/2 : null};
    });
    return {width, zero, longest, samples, positivePixels, negativePixels, tangentSlope: n > 1 ? (n*sxy-sx*sy)/(n*sxx-sx*sx) : null};
  }, {kind, times});
}

test('位移曲线越过原点，切线与实际坐标中的速度同斜率', async ({page}) => {
  await ordinary(page, 'xt', 2, -1);
  await expect(page.locator('#graphDisplacement')).toHaveText('-2.5 m');
  await expect(page.getByRole('img', {name: /位移—时间图.*-3.0 m\/s.*-2.5 m/})).toBeVisible();
  const ink = await readInk(page, 'xt', [2,4,6]);
  expect(ink.longest).toBeGreaterThan(ink.width/2);
  const [peak, origin, negative] = ink.samples;
  for (const s of ink.samples) expect(s.y).not.toBeNull();
  expect(peak.y).toBeLessThan(ink.zero-5); expect(Math.abs(origin.y-ink.zero)).toBeLessThan(4);
  expect(negative.y).toBeGreaterThan(ink.zero+10);
  const secant = (negative.y-origin.y)/(negative.x-origin.x);
  expect(ink.tangentSlope).not.toBeNull();
  expect(Math.abs(ink.tangentSlope-secant)).toBeLessThan(Math.abs(secant)*0.12 + 0.025);
});

test('速度过零的两块着色与有向面积一致', async ({page}) => {
  await ordinary(page, 'vt', 2, -1);
  await expect(page.locator('#positiveArea')).toHaveText('2.0 m');
  await expect(page.locator('#negativeArea')).toHaveText('-4.5 m');
  await expect(page.locator('#graphVelocity')).toHaveText('-3.0 m/s');
  const ink = await readInk(page, 'vt', [1,2,6]);
  expect(ink.longest).toBeGreaterThan(ink.width/2);
  for (const s of ink.samples) expect(s.y).not.toBeNull();
  expect(ink.samples[0].y).toBeLessThan(ink.zero-5); expect(Math.abs(ink.samples[1].y-ink.zero)).toBeLessThan(4);
  expect(ink.samples[2].y).toBeGreaterThan(ink.zero+10);
  expect(ink.negativePixels).toBeGreaterThan(50);
  const ratio = ink.positivePixels/ink.negativePixels;
  expect(ratio).toBeGreaterThan(0.32); expect(ratio).toBeLessThan(0.55);
});

test('负向匀速、静止及区间内部的最高点均能读出', async ({page}) => {
  await ordinary(page, 'vt', -2, 0);
  await expect(page.locator('#graphDisplacement')).toHaveText('-10.0 m');
  await expect(page.locator('#positiveArea')).toHaveText('0.0 m');
  await expect(page.locator('#negativeArea')).toHaveText('-10.0 m');
  await setSlider(page, 'gv0', 0);
  await expect(page.locator('#graphDisplacement')).toHaveText('0.0 m');
  await expect(page.locator('#graphVelocity')).toHaveText('0.0 m/s');
  await page.getByRole('button', {name: 'x–t 图', exact: true}).press('Enter');
  await setSlider(page, 'gv0', 4); await setSlider(page, 'ga', -1);
  const ink = await readInk(page, 'xt', [2,4,6]);
  for (const s of ink.samples) expect(s.y).not.toBeNull();
  expect(ink.samples[1].y).toBeLessThan(ink.samples[0].y-10);
  expect(Math.abs(ink.samples[0].y-ink.samples[2].y)).toBeLessThan(4);
});

test('多段模式使用九秒的本例读数，返回可调模型恢复原值', async ({page}) => {
  await page.getByRole('button', {name: '📈 v-t 图像'}).press('Enter');
  await setSlider(page, 'vtv0', -2); await setSlider(page, 'vta', 1); await setSlider(page, 'vtt', 5);
  await expect(page.locator('#vtDisp')).toHaveText('2.5 m');
  const multi = page.getByRole('button', {name: '多段运动', exact: true});
  await multi.press('Enter'); await expect(multi).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.locator('#fixedSteps')).toContainText('4.5 m/s');
  await expect(page.locator('#graphTime')).toHaveText('9.0 s');
  await expect(page.locator('#vtEnd')).toHaveText('0.0 m/s'); await expect(page.locator('#vtDisp')).toHaveText('27.0 m');
  await page.getByRole('button', {name: '梯形面积'}).press('Space');
  await expect(page.locator('#vtv0')).toHaveValue('-2'); await expect(page.locator('#vtv0V')).toHaveText('-2.0');
  await expect(page.locator('#vtEnd')).toHaveText('3.0 m/s'); await expect(page.locator('#vtDisp')).toHaveText('2.5 m');
});

test('切换与缩放后图像、读数和窄屏按键仍可用', async ({page}) => {
  await ordinary(page, 'vt', 1, 0);
  await page.getByRole('button', {name: '📖 运动概念'}).press('Enter');
  await expect(page.getByRole('img', {name: '运动的描述概念示意图'})).toBeVisible();
  await page.setViewportSize({width:320,height:760});
  await page.getByRole('button', {name: '📊 运动图像'}).press('Enter');
  await expect(page.getByRole('button', {name:'v–t 图',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#graphDisplacement')).toHaveText('5.0 m');
  const slider = page.getByRole('slider', {name:'加速度 (m/s²)',exact:true});
  await slider.press('ArrowLeft'); await expect(page.locator('#graphVelocity')).toHaveText('0.5 m/s');
  await expect(page.locator('#graphDisplacement')).toHaveText('3.75 m');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('.panel').scrollWidth <= document.querySelector('.panel').clientWidth)).toBe(true);
});
