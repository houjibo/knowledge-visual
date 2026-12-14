const {test, expect} = require('@playwright/test');
const base = process.env.KV_PUBLISHED_BASE_URL;
const lesson = base ? new URL('physics/uni/02-rigid-body.html', base).href : '/physics/uni/02-rigid-body.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
  await page.locator('.tab-btn[data-tab="point-angular-momentum"]').click();
});

test('位置变化保持角动量，偏移变号翻转方向，过原点或静止时归零', async ({page}) => {
  await expect(page.locator('#ppPositionReadout')).toHaveText('(−2.00, +1.00) m');
  await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('−6.00 kg·m²/s');
  await expect(page.locator('#ppDirectionReadout')).toHaveText('屏幕内（−z，⊗）');
  await page.locator('#ppPositionX').press('End');
  await expect(page.locator('#ppPositionReadout')).toHaveText('(+4.00, +1.00) m');
  await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('−6.00 kg·m²/s');
  await expect(page.locator('#ppParticle')).toHaveAttribute('cx', '492');

  await page.locator('#ppImpactParameter').press('Home');
  await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('+12.00 kg·m²/s');
  await expect(page.locator('#ppDirectionReadout')).toHaveText('屏幕外（+z，⊙）');
  await page.locator('#ppImpactParameter').focus();
  for (let i = 0; i < 20; i++) await page.keyboard.press('ArrowRight');
  await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('0.00 kg·m²/s');
  await expect(page.locator('#ppDirectionReadout')).toHaveText('为零（无方向）');
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await page.locator('#ppSpeed').press('Home');
  await expect(page.locator('#ppMomentumReadout')).toHaveText('0.00 kg·m/s');
  await expect(page.locator('#ppDirectionReadout')).toHaveText('为零（无方向）');
  await expect(page.locator('#ppMomentumVector')).toBeHidden();
});

test('预测题可键盘作答、订正并解释右手定则', async ({page}) => {
  const wrong = page.locator('input[name="ppPrediction"][value="out"]');
  await wrong.focus();
  await page.keyboard.press('Space');
  await page.locator('#checkPointAngularMomentumPrediction').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#ppPredictionFeedback')).toContainText('再试一次');
  await page.locator('input[name="ppPrediction"][value="in"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#checkPointAngularMomentumPrediction').press('Enter');
  await expect(page.locator('#ppPredictionFeedback')).toContainText('正确');
  await expect(page.locator('#ppPredictionFeedback')).toContainText('右手定则');
  await page.locator('.tab-btn[data-tab="rotation"]').press('Enter');
  await expect(page.locator('.tab-btn[data-tab="rotation"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.tab-btn[data-tab="point-angular-momentum"]').press('Space');
  await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('−6.00 kg·m²/s');
});

test('320、390、768 和 1280 像素均可通过键盘调整且无横向溢出', async ({page}) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({width, height: 760});
    await page.reload();
    await page.locator('.tab-btn[data-tab="point-angular-momentum"]').click();
    await page.locator('#ppMass').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#ppMassValue')).toHaveText('2.5 kg');
    await page.locator('#ppImpactParameter').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#ppAngularMomentumReadout')).toHaveText('−6.75 kg·m²/s');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('#pointAngularMomentumDiagram')).toBeVisible();
    await expect(page.locator('#checkPointAngularMomentumPrediction')).toBeVisible();
  }
});
