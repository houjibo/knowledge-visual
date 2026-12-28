const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/physics/high/magnetic-field.html');
});

test('five magnetic-field themes expose a single-selection tablist and linked panels', async ({ page }) => {
  const tablist = page.getByRole('tablist', { name: '磁场学习模式' });
  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'false');
  await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
  for (let index = 0; index < 5; index += 1) {
    const tab = tabs.nth(index);
    const panel = page.locator(`#sec${index}`);
    await expect(tab).toHaveAttribute('id', `magnetic-tab-${index}`);
    await expect(tab).toHaveAttribute('aria-controls', `sec${index}`);
    await expect(panel).toHaveAttribute('role', 'tabpanel');
    await expect(panel).toHaveAttribute('aria-labelledby', `magnetic-tab-${index}`);
    await expect(panel).toHaveAttribute('tabindex', '0');
  }
  await expect(page.locator('#sec0')).toBeVisible();
  await expect(page.locator('#sec1')).toBeHidden();
});

test('arrow, Home, End, Enter, and Space switch the focused magnetic-field panel', async ({ page }) => {
  const tabs = page.getByRole('tab');
  await tabs.nth(0).focus();
  await tabs.nth(0).press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec1')).toBeVisible();
  await expect(page.locator('#sec0')).toBeHidden();

  await tabs.nth(1).press('End');
  await expect(tabs.nth(4)).toBeFocused();
  await expect(page.locator('#sec4')).toBeVisible();
  await tabs.nth(4).press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(4)).toBeFocused();
  await tabs.nth(4).press('Home');
  await expect(tabs.nth(0)).toBeFocused();

  await tabs.nth(3).focus();
  await tabs.nth(3).press('Enter');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec3')).toBeVisible();

  await tabs.nth(2).focus();
  await tabs.nth(2).press('Space');
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#sec2')).toBeVisible();
});

test('320px magnetic-field tabs wrap without overflow and retain 44px targets', async ({ page }) => {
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
