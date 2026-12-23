const {test, expect} = require('@playwright/test');

const url = '/physics/high/interactions.html';

const sliderCases = [
  {mode: 'compose', name: /^F₁ 大小:?$/, id: 'f1Slider', readoutId: 'f1Val', value: '60', spoken: '60 牛顿', readout: '60N', next: '65', nextSpoken: '65 牛顿', nextReadout: '65N'},
  {mode: 'compose', name: /^F₂ 大小:?$/, id: 'f2Slider', readoutId: 'f2Val', value: '80', spoken: '80 牛顿', readout: '80N', next: '85', nextSpoken: '85 牛顿', nextReadout: '85N'},
  {mode: 'compose', name: /^夹角 θ:?$/, id: 'caSlider', readoutId: 'caVal', value: '60', spoken: '60 度', readout: '60°', next: '65', nextSpoken: '65 度', nextReadout: '65°'},
  {mode: 'decompose', name: /^角度 θ:?$/, id: 'dAngle', readoutId: 'dAngleVal', value: '30', spoken: '30 度', readout: '30°', next: '31', nextSpoken: '31 度', nextReadout: '31°'},
  {mode: 'decompose', name: /^力 F:?$/, id: 'dForce', readoutId: 'dForceVal', value: '80', spoken: '80 牛顿', readout: '80N', next: '85', nextSpoken: '85 牛顿', nextReadout: '85N'},
  {mode: 'equilibrium', name: /^质量 m:?$/, id: 'eqMass', readoutId: 'eqMassVal', value: '5', spoken: '5 千克', readout: '5kg', next: '5.5', nextSpoken: '5.5 千克', nextReadout: '5.5kg'},
  {mode: 'equilibrium', name: /^左绳角 α:?$/, id: 'eqA1', readoutId: 'eqA1Val', value: '45', spoken: '45 度', readout: '45°', next: '46', nextSpoken: '46 度', nextReadout: '46°'},
  {mode: 'equilibrium', name: /^右绳角 β:?$/, id: 'eqA2', readoutId: 'eqA2Val', value: '45', spoken: '45 度', readout: '45°', next: '46', nextSpoken: '46 度', nextReadout: '46°'},
];

test('all force sliders have associated names and synchronized unit-bearing keyboard values', async ({page}) => {
  await page.goto(url);

  for (const item of sliderCases) {
    await page.locator(`.tab[data-mode="${item.mode}"]`).click();
    const slider = page.getByRole('slider', {name: item.name});
    await expect(slider).toHaveCount(1);
    await expect(slider).toHaveValue(item.value);
    await expect(slider).toHaveAttribute('aria-valuetext', item.spoken);
    await expect(page.locator(`#${item.readoutId}`)).toHaveText(item.readout);

    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toHaveValue(item.next);
    await expect(slider).toHaveAttribute('aria-valuetext', item.nextSpoken);
    await expect(page.locator(`#${item.readoutId}`)).toHaveText(item.nextReadout);
    await expect(slider).toBeFocused();
    if (item.mode === 'compose') await expect(page.locator('#resMag')).not.toHaveText('--');
    if (item.mode === 'decompose') await expect(page.locator('#df1')).not.toHaveText('--');
  }

  await page.locator('.tab[data-mode="compose"]').click();
  await expect(page.locator('#f1Slider')).toHaveValue('65');
  await expect(page.locator('#f1Val')).toHaveText('65N');
  await page.locator('.tab[data-mode="decompose"]').click();
  await expect(page.locator('#dForce')).toHaveValue('85');
  await expect(page.locator('#dForceVal')).toHaveText('85N');
});

test('equilibrium tension vectors balance weight after mass and angle changes', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="equilibrium"]').click();
  await expect(page.locator('#eqT1')).toHaveText('35.4N');
  await expect(page.locator('#eqT2')).toHaveText('35.4N');

  const verifyBalance = async () => {
    const state = await page.evaluate(() => ({
      mass: Number(document.getElementById('eqMass').value),
      alpha: Number(document.getElementById('eqA1').value) * Math.PI / 180,
      beta: Number(document.getElementById('eqA2').value) * Math.PI / 180,
      leftTension: Number(document.getElementById('eqT1').textContent.replace('N', '')),
      rightTension: Number(document.getElementById('eqT2').textContent.replace('N', '')),
    }));
    const horizontal = -state.leftTension * Math.sin(state.alpha) + state.rightTension * Math.sin(state.beta);
    const vertical = state.leftTension * Math.cos(state.alpha) + state.rightTension * Math.cos(state.beta) - state.mass * 10;
    expect(Math.abs(horizontal)).toBeLessThan(0.1);
    expect(Math.abs(vertical)).toBeLessThan(0.1);
  };
  await verifyBalance();

  const mass = page.getByRole('slider', {name: /^质量 m:?$/});
  await mass.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(mass).toHaveValue('6');

  const left = page.getByRole('slider', {name: /^左绳角 α:?$/});
  await left.focus();
  for (let index = 0; index < 15; index++) await page.keyboard.press('ArrowLeft');
  await expect(left).toHaveValue('30');

  const right = page.getByRole('slider', {name: /^右绳角 β:?$/});
  await right.focus();
  for (let index = 0; index < 15; index++) await page.keyboard.press('ArrowRight');
  await expect(right).toHaveValue('60');
  await expect(page.locator('#eqA1Val')).toHaveText('30°');
  await expect(page.locator('#eqA2Val')).toHaveText('60°');
  await expect(page.locator('#eqT1')).toHaveText('52.0N');
  await expect(page.locator('#eqT2')).toHaveText('30.0N');
  await verifyBalance();

  await left.focus();
  await page.keyboard.press('End');
  await right.focus();
  await page.keyboard.press('End');
  await expect(left).toHaveValue('85');
  await expect(right).toHaveValue('85');
  await expect(page.locator('#eqT1')).not.toContainText(/NaN|Infinity/);
  await expect(page.locator('#eqT2')).not.toContainText(/NaN|Infinity/);
  await verifyBalance();

  await left.focus();
  await page.keyboard.press('Home');
  await right.focus();
  await page.keyboard.press('Home');
  await expect(left).toHaveValue('15');
  await expect(right).toHaveValue('15');
  await verifyBalance();
});

test('force sliders stay visible without horizontal overflow at 320px', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);

  for (const mode of ['compose', 'decompose', 'equilibrium']) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
    const sliders = page.getByRole('slider');
    const count = await sliders.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const slider = sliders.nth(index);
      await expect(slider).toBeVisible();
      const bounds = await slider.evaluate(element => {
        const rect = element.getBoundingClientRect();
        return {left: rect.left, right: rect.right, width: rect.width};
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.left).toBeGreaterThanOrEqual(0);
      expect(bounds.right).toBeLessThanOrEqual(320);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  }
});
