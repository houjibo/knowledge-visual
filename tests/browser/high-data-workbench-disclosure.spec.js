const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('computer/high/data-workbench.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/computer/high/data-workbench.html';

test('initial state keeps optional content closed and keyboard summaries reachable at 320px', async ({page}) => {
  await page.setViewportSize({width: 320, height: 720});
  await page.goto(topic);
  for (const id of ['data-cleanup-stage', 'ai-resource-stage', 'workbench-boundary-stage']) {
    const disclosure = page.locator(`#${id}`);
    await expect(disclosure.locator('summary')).toBeVisible();
    expect(await disclosure.evaluate(element => element.open)).toBe(false);
    await disclosure.locator('summary').focus();
    await page.keyboard.press('Enter');
    expect(await disclosure.evaluate(element => element.open)).toBe(true);
    await page.keyboard.press('Space');
    expect(await disclosure.evaluate(element => element.open)).toBe(false);
    expect(await disclosure.locator('summary').evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  const width = await page.evaluate(() => ({scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth}));
  expect(width.scroll).toBeLessThanOrEqual(width.client);
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-high-progress'))).toBeNull();
});

test('three correct UTF-8 predictions open the data challenge without earning completion', async ({page}) => {
  await page.goto(topic);
  for (const [symbol, bytes] of [['A', '1'], ['han', '3'], ['seedling', '4']]) {
    await page.locator('#symbol-select').selectOption(symbol);
    await page.locator('#byte-prediction').selectOption(bytes);
    await page.locator('#check-encoding').click();
  }
  await expect(page.locator('#data-cleanup-stage')).toHaveAttribute('open', '');
  await expect(page.locator('#analysis-panel')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('kv-computer-high-progress'))).toBeNull();
});
