const {test, expect} = require('@playwright/test');

const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/high/exponential-log.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/high/exponential-log.html';

test('概念区先给数据任务，次级法则和实验可按需展开', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  await expect(page.locator('#exponential-rate-lab')).toBeVisible();
  for (const id of ['exp-rules-details', 'exp-power-details', 'log-change-details', 'special-log-details']) {
    const disclosure = page.locator(`#${id}`);
    await expect(disclosure).toBeVisible();
    await expect(disclosure).not.toHaveAttribute('open', '');
  }
  const exponentDisclosure = page.locator('#exp-power-details');
  await exponentDisclosure.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(exponentDisclosure).toHaveAttribute('open', '');
  await expect(page.locator('#exp-power-rational-check')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(exponentDisclosure).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('主模式是可用方向键与 Home/End 的页签，点击保留实验值', async ({page}) => {
  await page.goto(topic);
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(page.getByRole('tablist')).toBeVisible();
  await expect(page.getByRole('tabpanel', {name: '概念理解'})).toBeVisible();
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');

  await tabs.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', {name: '函数图像'})).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(2)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(tabs.nth(3)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();

  await tabs.nth(1).click();
  await page.locator('#self-plot-x').fill('0');
  await page.locator('#self-plot-y').fill('1');
  await tabs.nth(0).click();
  await expect(page.locator('#rate-scenario')).toHaveValue('ideal');
  await tabs.nth(1).click();
  await expect(page.locator('#self-plot-x')).toHaveValue('0');
  await expect(page.locator('#self-plot-y')).toHaveValue('1');
});
