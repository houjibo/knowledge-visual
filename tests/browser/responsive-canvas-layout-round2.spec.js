const {test, expect} = require('@playwright/test');

async function expectCanvasFits(page, canvas) {
  await expect(canvas).toBeVisible();
  const bounds = await canvas.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  expect(await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)))
    .toBeLessThanOrEqual(page.viewportSize().width);
}

async function switchToPractice(page) {
  const practice = page.getByRole('button', {name: '🧪 练习'});
  await practice.focus();
  await page.keyboard.press('Enter');
  await expect(practice).toHaveAttribute('aria-pressed', 'true');
}

test('320px 与 390px 相平衡画布适配，温度和模式操作可用', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/chemistry/uni/phase-equilibrium.html');
    await expectCanvasFits(page, page.locator('#learnCanvas'));
    await page.locator('#temp').fill('-5');
    await expect(page.locator('#tempv')).toHaveText('-5 °C');
    await switchToPractice(page);
    await expectCanvasFits(page, page.locator('#practiceCanvas'));
  }
});

test('320px 与 390px 胶体画布适配，粒径和模式操作可用', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/chemistry/uni/colloid.html');
    await expectCanvasFits(page, page.locator('#learnCanvas'));
    await page.locator('#size').fill('120.5');
    await expect(page.locator('#sizev')).toHaveText('120.5 nm');
    await switchToPractice(page);
    await expectCanvasFits(page, page.locator('#practiceCanvas'));
  }
});

test('320px 与 390px RLC 画布适配，频率和模式操作可用', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/physics/uni/rlc-circuit.html');
    await expectCanvasFits(page, page.locator('#learnCanvas'));
    await page.locator('#f').fill('70');
    await expect(page.locator('#fv')).toHaveText('70 Hz');
    await switchToPractice(page);
    await expectCanvasFits(page, page.locator('#practiceCanvas'));
  }
});
