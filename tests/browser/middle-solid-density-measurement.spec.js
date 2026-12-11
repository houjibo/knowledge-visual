const {test, expect} = require('@playwright/test');

test.beforeEach(async ({page}, testInfo) => {
  if (testInfo.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
});

async function openBalance(page) {
  const base = process.env.KV_PUBLISHED_BASE_URL;
  const path = 'physics/middle/mass-density.html';
  await page.goto(base ? new URL(path, base.endsWith('/') ? base : base + '/').href : '/' + path);
  await page.getByRole('button', {name: /天平使用/}).click();
}

async function weighFirstSolid(page) {
  const rider = page.getByRole('slider', {name: '游码位置'});
  await rider.press('Home');
  await page.getByRole('button', {name: '调平空载天平'}).click();
  await page.getByRole('button', {name: '将未知物放左盘'}).click();
  await page.getByRole('button', {name: /^\+20 g/}).click();
  await page.getByRole('button', {name: /^\+5 g/}).click();
  for (let tick = 0; tick < 4; tick++) await rider.press('ArrowRight');
  await page.getByLabel(/平衡后读数/).fill('25.4');
  await page.getByRole('button', {name: '核对读数'}).click();
  await expect(page.locator('#sampleMeasurement')).toContainText('25.4 g');
}

async function recordLevels(page) {
  await page.getByLabel('浸没前液面（mL）').fill('22');
  await page.getByRole('button', {name: '记录初始液面'}).click();
  await page.getByRole('button', {name: '完全浸没同一样品'}).click();
  await page.getByLabel('浸没后液面（mL）').fill('32');
  await page.getByRole('button', {name: '记录浸没后液面'}).click();
}

async function finishRecord(page) {
  await page.getByLabel('固体体积（cm³）').fill('10');
  await page.getByLabel('固体密度（g/cm³）').fill('2.54');
  await page.getByLabel(/若气泡/).selectOption('low');
  await page.getByRole('button', {name: '核对实验记录'}).press('Enter');
  await expect(page.locator('#displacementResults li')).toHaveCount(1);
}

test('同一固体保留小数质量，以两次液面计算密度并解释气泡', async ({page}) => {
  await openBalance(page);
  await expect(page.getByRole('heading', {name: '测出这块固体的密度'})).toBeVisible();
  await expect(page.locator('#displacementSteps')).toBeHidden();
  await weighFirstSolid(page);
  await page.getByRole('link', {name: '继续测这件样品的体积'}).press('Enter');
  await expect(page.getByRole('heading', {name: '测出这块固体的密度'})).toBeFocused();
  await expect(page.locator('#cylinderScale')).toContainText('20 mL 刻线上方第 2 小格');
  await expect(page.getByRole('button', {name: '完全浸没同一样品'})).toBeDisabled();
  await expect(page.getByRole('button', {name: '核对实验记录'})).toBeDisabled();
  await page.getByRole('button', {name: '记录初始液面'}).click();
  await expect(page.locator('#displacementFeedback')).toContainText('重读');
  await page.getByLabel('浸没前液面（mL）').fill('23');
  await page.getByRole('button', {name: '记录初始液面'}).click();
  await expect(page.getByRole('button', {name: '完全浸没同一样品'})).toBeDisabled();
  await page.getByLabel('浸没前液面（mL）').fill('22');
  await page.getByRole('button', {name: '记录初始液面'}).press('Enter');
  await page.getByRole('button', {name: '完全浸没同一样品'}).press('Space');
  await expect(page.locator('#sampleMeasurement')).toContainText('天平图保留浸没前的称量记录 25.4 g');
  await expect(page.locator('#cylinderScale')).toContainText('30 mL 刻线上方第 2 小格');
  await page.getByLabel('浸没后液面（mL）').fill('10');
  await page.getByRole('button', {name: '记录浸没后液面'}).click();
  await expect(page.locator('#displacementFeedback')).toContainText('浸没后的整条液面刻度');
  await page.getByLabel('浸没后液面（mL）').fill('32');
  await page.getByRole('button', {name: '记录浸没后液面'}).click();
  const check = page.getByRole('button', {name: '核对实验记录'});
  await page.getByLabel('固体体积（cm³）').fill('32');
  await check.click();
  await expect(page.locator('#displacementFeedback')).toContainText('减去');
  await page.getByLabel('固体体积（cm³）').fill('10');
  await page.getByLabel('固体密度（g/cm³）').fill('2.50');
  await check.click();
  await expect(page.locator('#displacementFeedback')).toContainText('天平质量');
  await page.getByLabel('固体密度（g/cm³）').fill('2.54');
  await page.getByLabel(/若气泡/).selectOption('high');
  await check.click();
  await expect(page.locator('#displacementFeedback')).toContainText('分母偏大');
  await expect(page.locator('#displacementResults li')).toHaveCount(0);
  await finishRecord(page);
  await expect(page.locator('#displacementResults li')).toContainText('25.4 g');
  await expect(page.locator('#displacementResults li')).toContainText('22 → 32 mL');
  await expect(page.locator('#displacementResults li')).toContainText('2.54 g/cm³');
  await expect(check).toBeDisabled();
});

test('独立计算器、换样和已完成的实验记录各自保留正确状态', async ({page}) => {
  await openBalance(page);
  await weighFirstSolid(page);
  await recordLevels(page);
  await page.getByRole('button', {name: /密度计算/}).click();
  await expect(page.locator('#dmOut')).toHaveText('100');
  await expect(page.locator('#dvOut')).toHaveText('50');
  await page.getByRole('button', {name: /天平使用/}).click();
  await expect(page.getByLabel('浸没前液面（mL）')).toHaveValue('22');
  await expect(page.getByLabel('浸没后液面（mL）')).toHaveValue('32');
  await finishRecord(page);
  await page.getByRole('button', {name: /换一个未知物/}).click();
  await expect(page.locator('#sampleMeasurement')).toHaveText(/样品 2 待称量/);
  await expect(page.locator('#displacementSteps')).toBeHidden();
  for (const id of ['initialLevel', 'finalLevel', 'measuredVolume', 'measuredDensity', 'bubbleEffect']) {
    await expect(page.locator('#' + id)).toHaveValue('');
  }
  await expect(page.locator('#displacementResults li')).toHaveText(/样品 1.*25.4 g.*10 cm³.*2.54 g\/cm³/);
  await expect(page.locator('#displacementHistory')).toBeVisible();
  await expect(page.locator('#completionStatus')).toContainText('密度练习（待完成）');
});

test('换样使已取得的一次液面读数失效，未完成测量不进入历史', async ({page}) => {
  await openBalance(page);
  await weighFirstSolid(page);
  await page.getByLabel('浸没前液面（mL）').fill('22');
  await page.getByRole('button', {name: '记录初始液面'}).click();
  await page.getByRole('button', {name: /换一个未知物/}).click();
  await expect(page.locator('#initialLevel')).toHaveValue('');
  await expect(page.locator('#immerseSolid')).toBeDisabled();
  await expect(page.locator('#sampleMeasurement')).toHaveText(/样品 2 待称量/);
  await expect(page.locator('#displacementHistory')).toBeHidden();
});

test('画布不可用时通过同一刻线描述完成排水实验', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地缺少画布情境');
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await openBalance(page);
  await weighFirstSolid(page);
  await expect(page.locator('#cylinderCanvas')).toBeHidden();
  await expect(page.locator('#cylinderScale')).toContainText('20 mL 刻线上方第 2 小格');
  await recordLevels(page);
  await finishRecord(page);
  await expect(page.locator('#displacementFeedback')).toContainText('所算密度偏小');
});

test('浸没后天平图显示历史称量，圆柱侧视尺寸与排水量一致', async ({page}) => {
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL, '本地绘图指令观测');
  await page.addInitScript(() => {
    const originalText = CanvasRenderingContext2D.prototype.fillText;
    const originalRect = CanvasRenderingContext2D.prototype.fillRect;
    window.balanceDrawing = [];
    window.solidDrawing = [];
    CanvasRenderingContext2D.prototype.fillText = function(text, ...args) {
      if (this.canvas.id === 'mainCanvas') window.balanceDrawing.push(String(text));
      return originalText.call(this, text, ...args);
    };
    CanvasRenderingContext2D.prototype.fillRect = function(x, y, width, height) {
      if (this.canvas.id === 'cylinderCanvas') window.solidDrawing.push({x, y, width, height});
      return originalRect.call(this, x, y, width, height);
    };
  });
  await openBalance(page);
  await weighFirstSolid(page);
  expect(await page.evaluate(() => window.solidDrawing)).toHaveLength(0);
  await recordLevels(page);
  const drawn = await page.evaluate(() => ({title: window.balanceDrawing.at(-1), solid: window.solidDrawing.at(-1)}));
  expect(drawn.title).toBe('浸没前的称量记录 · 25.4 g');
  // Liquid levels are 4.2 px per mL with 70 px of water width. The solid is also a cylinder.
  const areaFraction = (drawn.solid.width / 70) ** 2;
  expect(drawn.solid.height * areaFraction / 4.2).toBeCloseTo(10, 4);
  expect(drawn.solid.y).toBeGreaterThan(244 - 32 * 4.2);
});
