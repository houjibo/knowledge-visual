const {test, expect} = require('@playwright/test');

for (const width of [320, 390]) {
  test(`位置与顺序在 ${width}px 下场景边界、排队反馈和模式操作有效`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/math/topics/position-basic/index.html');

    const layout = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      sceneRight: document.querySelector('#scene-box').getBoundingClientRect().right
    }));
    expect(layout.page, JSON.stringify(layout)).toBeLessThanOrEqual(width + 1);
    expect(layout.sceneRight, JSON.stringify(layout)).toBeLessThanOrEqual(width + 1);

    const mode = page.locator('.mode-tab[data-mode="queue"]');
    await mode.focus();
    await page.keyboard.press('Enter');
    await expect(mode).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#queue-box')).toBeVisible();
    await page.locator('#queue-options button').first().click();
    await expect(page.locator('#queue-result')).not.toBeEmpty();
    expect(errors).toEqual([]);
  });
}
