const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/uni/electrostatic-field.html');
});

test('five university electrostatic-field topics expose selected tabs and linked panels', async ({ page }) => {
  const tablist = page.getByRole('tablist', { name: '静电场学习主题' });
  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'false');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
  for (let index = 0; index < 5; index += 1) {
    const tab = tabs.nth(index);
    const panel = page.locator(`#sec-${index}`);
    await expect(tab).toHaveAttribute('id', `electrostatic-tab-${index}`);
    await expect(tab).toHaveAttribute('aria-controls', `sec-${index}`);
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute('aria-labelledby', `electrostatic-tab-${index}`);
    await expect(panel).toHaveAttribute('tabindex', '0');
  }
  await expect(page.locator('#sec-0')).toBeVisible();
  await expect(page.locator('#sec-1')).toBeHidden();
});

test('arrow, Home, End, Enter, and Space switch the selected field panel', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-1')).toBeVisible();
  await expect(page.locator('#sec-0')).toBeHidden();

  await tabs.nth(1).press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(page.locator('#sec-4')).toBeVisible();
  await tabs.nth(4).press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(4)).toBeFocused();
  await tabs.nth(4).press('Home');
  await expect(tabs.nth(0)).toBeFocused();

  await tabs.nth(3).focus();
  await tabs.nth(3).press('Enter');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-3')).toBeVisible();
  await tabs.nth(2).focus();
  await tabs.nth(2).press('Space');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec-2')).toBeVisible();
});

test('320px university electrostatic tabs wrap and retain 44px targets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const result = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('.tabs [role="tab"]')];
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      heights: tabs.map(tab => tab.getBoundingClientRect().height),
    };
  });
  expect(result.overflow).toBe(0);
  expect(result.heights).toHaveLength(5);
  expect(Math.min(...result.heights)).toBeGreaterThanOrEqual(44);
});
