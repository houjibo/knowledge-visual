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

test('320px 与 390px 波动光学的各模式画布适配，参数可调且模式支持键盘', async ({page}) => {
  const tabs = page.locator('.tab[data-tab]');
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/physics/uni/08-wave-optics.html');
    await expect(page.getByRole('tablist', {name: '波动光学实验'})).toBeVisible();
    await expectCanvasFits(page, page.locator('#cvInterf'));
    await page.locator('#sWaveLen').fill('610');
    await expect(page.locator('#vWaveLen')).toHaveText('610');

    await tabs.nth(0).focus();
    const canvasIdsByTab = [['cvInterf'], ['cvDiffr'], ['cvPolar'], ['cvThin', 'cvThinColor'], []];
    for (let index = 1; index < canvasIdsByTab.length; index++) {
      await page.keyboard.press('ArrowRight');
      const tab = tabs.nth(index);
      await expect(tab).toBeFocused();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      const canvasIds = canvasIdsByTab[index];
      for (const id of canvasIds) await expectCanvasFits(page, page.locator('#' + id));
    }
    await page.keyboard.press('End');
    await expect(tabs.nth(4)).toBeFocused();
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toBeFocused();
  }
});

test('320px 与 390px 多普勒页面画布在内，速度输入继续更新频率', async ({page}) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/physics/uni/doppler.html');
    await expectCanvasFits(page, page.locator('#learnCanvas'));
    await page.getByRole('slider', {name: '声源速度 vₛ（向右为正，m/s）', exact: true}).fill('100');
    await expect(page.locator('#calc-f')).toHaveText('708.3 Hz');
    const panelBounds = await page.locator('#sec-learn .panel').boundingBox();
    expect(panelBounds.x + panelBounds.width).toBeLessThanOrEqual(width + 1);
  }
});

test('320px 与 390px 电化学画布适配，原生模式按钮可键盘切换', async ({page}) => {
  const tabs = page.locator('.tabs .tab');
  for (const width of [320, 390]) {
    await page.setViewportSize({width, height: 844});
    await page.goto('/chemistry/uni/electrochem.html');
    await expect(page.getByRole('button', {name: '📖 学习'})).toHaveAttribute('aria-pressed', 'true');
    await expectCanvasFits(page, page.locator('#learnCanvas'));
    await page.locator('#cu').fill('1');
    await expect(page.locator('#cuv')).toHaveText('10.00 M');

    await page.getByRole('button', {name: '🧪 练习'}).focus();
    await page.keyboard.press('Enter');
    await expect(tabs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expectCanvasFits(page, page.locator('#practiceCanvas'));
    await page.getByRole('button', {name: '🎯 测验'}).focus();
    await page.keyboard.press('Space');
    await expect(tabs.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expectCanvasFits(page, page.locator('#quizCanvas'));
  }
});
