const {test, expect} = require('@playwright/test');

const base = process.env.KV_PUBLISHED_BASE_URL;
const lesson = base ? new URL('physics/uni/mechanics.html', base).href : '/physics/uni/mechanics.html';

test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(lesson);
  await page.locator('.tab[data-mode="center-of-mass"]').click();
});

test('质量加权位置、总动量与质心速度显示同一系统状态', async ({page}) => {
  await expect(page.locator('#cmPosition')).toHaveText('+1.00 m');
  await expect(page.locator('#cmMomentum')).toHaveText('-2.00 kg·m/s');
  await expect(page.locator('#cmVelocity')).toHaveText('-0.50 m/s');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('role', 'img');
  await expect(page.locator('#mainCanvas')).toHaveAttribute('aria-label', /质心在 1\.00 米/);

  await page.locator('#cmMass1').focus();
  await page.keyboard.press('End');
  await expect(page.locator('#cmPosition')).toHaveText('-0.29 m');
  await expect(page.locator('#cmVelocity')).toHaveText('+0.14 m/s');
});

test('成对内力改变质点加速度但不改变质心加速度，外力按总质量决定结果', async ({page}) => {
  const mass1 = page.locator('#cmMass1');
  const mass2 = page.locator('#cmMass2');
  await mass1.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await mass2.focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.locator('#cmTime').press('End');

  await expect(page.locator('#cmAcceleration1')).toHaveText('+0.25 m/s²');
  await expect(page.locator('#cmAcceleration2')).toHaveText('-0.25 m/s²');
  await expect(page.locator('#cmAcceleration')).toHaveText('0.00 m/s²');
  await page.locator('#cmInternalForce').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#cmAcceleration1')).toHaveText('+0.50 m/s²');
  await expect(page.locator('#cmAcceleration2')).toHaveText('-0.50 m/s²');
  await expect(page.locator('#cmAcceleration')).toHaveText('0.00 m/s²');

  await page.locator('#cmExternalForce').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#cmAcceleration1')).toHaveText('+1.00 m/s²');
  await expect(page.locator('#cmAcceleration2')).toHaveText('-0.50 m/s²');
  await expect(page.locator('#cmAcceleration')).toHaveText('+0.25 m/s²');
  await expect(page.locator('#cmPosition')).toHaveText('+0.13 m');
});

test('预测题可键盘作答、获得提示并订正', async ({page}) => {
  await page.locator('input[name="cmPrediction"][value="increases"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#checkCmPrediction').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cmPredictionFeedback')).toContainText('再试一次');
  await page.locator('input[name="cmPrediction"][value="unchanged"]').focus();
  await page.keyboard.press('Space');
  await page.locator('#checkCmPrediction').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cmPredictionFeedback')).toContainText('正确');
  await expect(page.locator('#cmPredictionFeedback')).toContainText('系统总力中相消');

  await page.locator('.tab[data-mode="momentum"]').press('Enter');
  await expect(page.locator('#momEq')).toBeVisible();
  await page.locator('.tab[data-mode="center-of-mass"]').press('Space');
  await expect(page.locator('#cmPosition')).toHaveText('+1.00 m');
});

test('320、390、768 和 1280 像素均可键盘操作且无横向溢出', async ({page}) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({width, height: 760});
    await page.reload();
    await page.locator('.tab[data-mode="center-of-mass"]').click();
    await page.locator('#cmTime').focus();
    await page.keyboard.press('End');
    await expect(page.locator('#cmTimeValue')).toHaveText('1.0 s');
    await expect(page.locator('#cmDiagramDescription')).toContainText('质量加权质心');
    await expect(page.locator('#checkCmPrediction')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
