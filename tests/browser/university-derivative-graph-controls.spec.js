const {test, expect} = require('@playwright/test');

const url = '/math/uni/derivative.html';

test('higher derivatives expose named function and curve controls with stable slider focus', async ({page}) => {
  await page.goto(url);
  await page.locator('.tab[data-mode="higher"]').click();

  const functions = page.getByRole('group', {name: '高阶导数函数选择'});
  const cubic = functions.getByRole('button', {name: 'x³', exact: true});
  await expect(cubic).toHaveAttribute('aria-pressed', 'false');
  await cubic.focus();
  await page.keyboard.press('Enter');
  await expect(cubic).toBeFocused();
  await expect(cubic).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.info-grid')).toContainText("f'(1.0) = 3.0000");

  const curves = page.getByRole('group', {name: '高阶导数曲线'});
  const firstDerivative = curves.getByRole('button', {name: '一阶导数曲线', exact: true});
  await expect(firstDerivative).toHaveAttribute('aria-pressed', 'true');
  await firstDerivative.focus();
  await page.keyboard.press('Space');
  await expect(firstDerivative).toBeFocused();
  await expect(firstDerivative).toHaveAttribute('aria-pressed', 'false');

  const x0 = page.getByRole('slider', {name: /^x₀$/});
  await expect(x0).toHaveAttribute('aria-valuetext', 'x₀ = 1.0');
  await x0.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(x0).toBeFocused();
  await expect(x0).toHaveValue('1.2');
  await expect(x0).toHaveAttribute('aria-valuetext', 'x₀ = 1.2');
  await expect(page.locator('#higherX0Value')).toHaveText('1.2');

  await page.locator('.tab[data-mode="differential"]').click();
  const differentialX0 = page.getByRole('slider', {name: /^x₀$/});
  await differentialX0.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(differentialX0).toHaveValue('0.9');
  await page.locator('.tab[data-mode="higher"]').click();
  await expect(page.getByRole('slider', {name: /^x₀$/})).toHaveValue('1.2');
});

test('differential controls retain focus and synchronize linear approximation values', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('.tab[data-mode="differential"]').click();

  const functions = page.getByRole('group', {name: '微分函数选择'});
  const sine = functions.getByRole('button', {name: 'sin(x)', exact: true});
  await sine.focus();
  await page.keyboard.press('Space');
  await expect(sine).toBeFocused();
  await expect(sine).toHaveAttribute('aria-pressed', 'true');

  const x0 = page.getByRole('slider', {name: /^x₀$/});
  await expect(x0).toHaveAttribute('aria-valuetext', 'x₀ = 1.0');
  await x0.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(x0).toBeFocused();
  await expect(x0).toHaveValue('1.2');
  await expect(page.locator('#differentialX0Value')).toHaveText('1.2');

  const dx = page.getByRole('slider', {name: /^dx$/});
  await expect(dx).toHaveAttribute('aria-valuetext', 'dx = 0.80');
  await dx.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(dx).toBeFocused();
  await expect(dx).toHaveValue('0.82');
  await expect(dx).toHaveAttribute('aria-valuetext', 'dx = 0.82');
  await expect(page.locator('#dxValue')).toHaveText('0.82');
  await expect(page.locator('#dyExactValue')).not.toBeEmpty();
  await expect(page.locator('#dyLinearValue')).not.toBeEmpty();

  const logarithm = functions.getByRole('button', {name: 'ln(x)', exact: true});
  await logarithm.click();
  await x0.focus();
  await page.keyboard.press('Home');
  await expect(x0).toHaveValue('-2');
  await expect(page.locator('#dyExactValue')).toHaveText('未定义');
  await expect(page.locator('#dyLinearValue')).toHaveText('未定义');
  await expect(page.locator('.info-grid')).not.toContainText('NaN');
  expect(errors).toEqual([]);
});

test('higher derivative and differential controls fit a 320px viewport', async ({page}) => {
  await page.setViewportSize({width: 320, height: 800});
  await page.goto(url);

  for (const mode of ['higher', 'differential']) {
    await page.locator(`.tab[data-mode="${mode}"]`).click();
    const panel = page.locator('#panel');
    const controls = panel.locator('button, input[type="range"]');
    expect(await controls.count()).toBeGreaterThan(0);
    for (let index = 0; index < await controls.count(); index++) {
      const control = controls.nth(index);
      await expect(control).toBeVisible();
      const bounds = await control.evaluate(element => {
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
