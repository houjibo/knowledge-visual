const {test, expect} = require('@playwright/test');
const base = process.env.KV_PUBLISHED_BASE_URL;
const lesson = base ? new URL('physics/uni/mechanics.html', base).href : '/physics/uni/mechanics.html';

async function seek(page, percentage) {
  const slider = page.locator('#kinTime');
  await slider.press('Home');
  for (let i = 0; i < percentage; i++) await slider.press('ArrowRight');
  await expect(slider).toHaveValue(String(percentage));
}

// Observe actual painted labels and pixels without importing the application model.
async function paintedPoint(page, color) {
  return page.locator('#mainCanvas').evaluate((canvas, rgb) => {
    const {width, height} = canvas;
    const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
    const seen = new Uint8Array(width * height), matches = index => rgb.every((c, k) => Math.abs(pixels[index * 4 + k] - c) < 8);
    let largest = {count: 0};
    for (let index = 0; index < width * height; index++) {
      if (seen[index] || !matches(index)) continue;
      const queue = [index]; seen[index] = 1;
      let sumX = 0, sumY = 0;
      for (let at = 0; at < queue.length; at++) {
        const next = queue[at], x = next % width, y = Math.floor(next / width);
        sumX += x; sumY += y;
        for (const [nx, ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]) {
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const neighbour = ny * width + nx;
          if (!seen[neighbour] && matches(neighbour)) { seen[neighbour] = 1; queue.push(neighbour); }
        }
      }
      if (queue.length > largest.count) largest = {count: queue.length, x: sumX / queue.length, y: sumY / queue.length};
    }
    const ratio = width / canvas.getBoundingClientRect().width;
    return {count: largest.count, x: largest.x / ratio, y: largest.y / ratio, labels: window.__mechanicsPaint.labels,
      height: height / ratio};
  }, color);
}

function calibration(labels, coordinate) {
  const rows = labels.map(row => ({...row, number: Number(row.text.replace('−', '-'))})).filter(row => Number.isFinite(row.number));
  const first = rows.reduce((a,b) => a.number < b.number ? a : b), last = rows.reduce((a,b) => a.number > b.number ? a : b);
  const scale = (last[coordinate] - first[coordinate]) / (last.number - first.number);
  return {read: value => first.number + (value-first[coordinate])/scale, scale, error: 1.5/Math.abs(scale)};
}

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320, height:760});
  await page.addInitScript(() => {
    window.__mechanicsPaint = {labels:[]};
    const clear = CanvasRenderingContext2D.prototype.clearRect, text = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.clearRect = function(...args) {
      if (this.canvas.id === 'mainCanvas') window.__mechanicsPaint = {labels:[]};
      return clear.apply(this,args);
    };
    CanvasRenderingContext2D.prototype.fillText = function(value,x,y,...rest) {
      if (this.canvas.id === 'mainCanvas') window.__mechanicsPaint.labels.push({text:String(value),x,y});
      return text.call(this,value,x,y,...rest);
    };
  });
  await page.goto(lesson);
});

test('参数改变后方程立即采用同一初速度和加速度', async ({page}) => {
  await page.locator('#v0Slider').press('Home');
  await expect(page.locator('#kinEq')).toContainText('1.0t');
  await page.locator('[data-type=accel]').click();
  await page.locator('#aSlider').press('Home');
  await expect(page.locator('#kinEq')).toContainText('− 1.00t²');
  await seek(page,44);
  await expect(page.locator('#kinX')).toHaveText('−2.64 m');
  await expect(page.locator('#kinVx')).toHaveText('−3.40 m/s');
});

test('负位移和超过十米的实际着色点与刻度及速度图一致', async ({page}) => {
  await page.locator('[data-type=accel]').press('Enter');
  await page.locator('#v0Slider').press('Home'); await page.locator('#aSlider').press('Home'); await seek(page,44);
  let point = await paintedPoint(page,[59,130,246]); expect(point.count).toBeGreaterThan(50);
  let axis = calibration(point.labels.filter(row => Math.abs(row.y-point.y-23)<3), 'x');
  expect(Math.abs(axis.read(point.x)+2.64)).toBeLessThan(axis.error);
  const velocity = await paintedPoint(page,[239,68,68]); expect(velocity.count).toBeGreaterThan(30);
  const timeLabels = velocity.labels.filter(row=>row.y>velocity.height-34);
  const time = calibration(timeLabels,'x'), left = Math.min(...timeLabels.map(row=>row.x));
  const speed = calibration(velocity.labels.filter(row=>row.x<left-2&&row.y>190),'y');
  expect(Math.abs(time.read(velocity.x)-2.2)).toBeLessThan(time.error);
  expect(Math.abs(speed.read(velocity.y)+3.4)).toBeLessThan(speed.error);
  await page.locator('[data-type=uniform]').press('Space'); await page.locator('#v0Slider').press('End'); await seek(page,44);
  point = await paintedPoint(page,[59,130,246]); axis = calibration(point.labels.filter(row=>Math.abs(row.y-point.y-23)<3),'x');
  expect(Math.abs(axis.read(point.x)-22)).toBeLessThan(axis.error); await expect(page.locator('#kinX')).toHaveText('22.00 m');
});

test('抛体初速度和向上坐标方程一致并在落地点停止', async ({page}) => {
  await page.locator('[data-type=projectile]').click();
  await expect(page.locator('#kinInfo')).toContainText('2.12 m/s');
  await expect(page.locator('#kinEq')).toContainText('− 4.90t²');
  await page.locator('#v0Slider').press('End'); await seek(page,50);
  await expect(page.locator('#kinX')).toHaveText('5.10 m'); await expect(page.locator('#kinY')).toHaveText('2.55 m'); await expect(page.locator('#kinVy')).toHaveText('0.00 m/s');
  const point = await paintedPoint(page,[59,130,246]);
  const xAxis = calibration(point.labels.filter(row=>row.y>point.height-34),'x');
  const left = Math.min(...point.labels.filter(row=>row.y>point.height-34).map(row=>row.x));
  const yAxis = calibration(point.labels.filter(row=>row.x<left-2&&row.y>40),'y');
  expect(Math.abs(Math.abs(xAxis.scale/yAxis.scale)-1)).toBeLessThan(.01);
  expect(Math.abs(xAxis.read(point.x)-100/19.6)).toBeLessThan(xAxis.error);
  expect(Math.abs(yAxis.read(point.y)-100/39.2)).toBeLessThan(yAxis.error);
  await page.locator('#kinTime').press('End'); await expect(page.locator('#kinY')).toHaveText('0.00 m'); await expect(page.locator('#kinX')).toHaveText('10.20 m');
  await expect(page.locator('#kinStatus')).toContainText('落地');
});

test('播放暂停时间定位及回到起点均保持真实画面', async ({page}) => {
  const canvas=page.locator('#mainCanvas'); await expect(page.locator('#kinStatus')).toContainText('暂停');
  const before=await canvas.evaluate(c=>c.toDataURL()); await page.waitForTimeout(150); expect(await canvas.evaluate(c=>c.toDataURL())).toBe(before);
  await page.locator('#kinPlay').press('Enter'); await expect.poll(()=>page.locator('#kinTime').inputValue()).not.toBe('0');
  await page.locator('#kinPlay').press('Space'); const paused=await canvas.evaluate(c=>c.toDataURL()); await page.waitForTimeout(160); expect(await canvas.evaluate(c=>c.toDataURL())).toBe(paused);
  await seek(page,80); await expect(page.locator('#kinT')).toHaveText('4.00 s'); await page.locator('#kinReset').press('Enter'); await expect(page.locator('#kinT')).toHaveText('0.00 s');
  await page.emulateMedia({reducedMotion:'reduce'}); await page.reload(); await expect(page.locator('#kinStatus')).toContainText('暂停');
});

test('320至桌面宽度的三种运动及五个主题入口可用键盘且无溢出', async ({page}) => {
  for(const width of [320,390,768,1280]) {
    await page.setViewportSize({width,height:760});
    for(const kind of ['uniform','accel','projectile']) {
      await page.locator('[data-type='+kind+']').click();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
    for(const mode of ['newton','momentum','energy','quiz','kinematics']) {
      const tab=page.locator('.tab[data-mode='+mode+']'); await tab.focus(); await page.keyboard.press('Enter');
      await expect(tab).toHaveAttribute('aria-pressed','true');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
  }
});

test('离开运动学取消播放并在返回后保留参数与所选时刻', async ({page}) => {
  await page.locator('[data-type=accel]').press('Enter'); await page.locator('#v0Slider').press('End'); await page.locator('#aSlider').press('Home'); await seek(page,60);
  await page.locator('.tab[data-mode=newton]').press('Enter'); await page.waitForTimeout(150); await page.locator('.tab[data-mode=kinematics]').press('Space');
  await expect(page.locator('[data-type=accel]')).toHaveAttribute('aria-pressed','true'); await expect(page.locator('#kinT')).toHaveText('3.00 s'); await expect(page.locator('#kinX')).toHaveText('21.00 m');
  await expect(page.locator('#kinStatus')).toContainText('暂停');
  const image=await page.locator('#mainCanvas').evaluate(c=>c.toDataURL()); await page.waitForTimeout(150); expect(await page.locator('#mainCanvas').evaluate(c=>c.toDataURL())).toBe(image);
  await page.locator('#kinPlay').press('Enter');
  await expect.poll(()=>page.locator('#kinTime').inputValue()).not.toBe('60');
  await page.locator('.tab[data-mode=energy]').press('Enter');
  await page.locator('.tab[data-mode=kinematics]').press('Space');
  await expect(page.locator('#kinStatus')).toContainText('暂停');
  const stopped=await page.locator('#mainCanvas').evaluate(c=>c.toDataURL());
  await page.waitForTimeout(150); expect(await page.locator('#mainCanvas').evaluate(c=>c.toDataURL())).toBe(stopped);
});

test('320px 站点导航不遮挡标题或滚动中的图表', async ({page}) => {
  await page.setViewportSize({width:320,height:760});
  const navigation=page.locator('.kv-nav'),heading=page.locator('header h1');
  await expect(navigation).toBeVisible();
  const [navBox,headingBox]=await Promise.all([navigation.boundingBox(),heading.boundingBox()]);
  expect(navBox.y+navBox.height).toBeLessThanOrEqual(headingBox.y);
  await page.evaluate(()=>window.scrollTo(0,600));
  await expect.poll(async()=>{
    const box=await navigation.boundingBox();
    return box.y+box.height;
  }).toBeLessThanOrEqual(0);
});
