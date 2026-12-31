const {test, expect} = require('@playwright/test');

const publishedBase = process.env.KV_PUBLISHED_BASE_URL?.replace(/\/?$/, '/') || '';
const topic = publishedBase
  ? new URL('computer/high/iot-feedback-control.html', publishedBase).href
  : '/computer/high/iot-feedback-control.html';
const progressKey = 'kv-computer-high-progress';

test('the feedback experiment stays active while later missions open natively', async ({page}) => {
  await page.goto(topic);
  await expect(page.locator('#scenario')).toBeVisible();
  await expect(page.locator('#check-prediction')).toBeEnabled();
  await expect(page.locator('#deployment-summary')).toBeVisible();
  await expect(page.locator('#autonomy-summary')).toBeVisible();
  await expect(page.locator('#deployment-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#autonomy-details')).not.toHaveAttribute('open', '');
  await expect(page.locator('#architecture')).toBeHidden();
  await expect(page.locator('input[name="autonomy-judgement"]').first()).toBeHidden();

  const before = await page.evaluate(key => ({
    saved: localStorage.getItem(key),
    done: document.querySelectorAll('#learning-steps li[data-done="true"]').length,
  }), progressKey);

  await page.locator('#deployment-summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#architecture')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#architecture')).toBeHidden();

  await page.locator('#autonomy-summary').click();
  await expect(page.locator('input[name="autonomy-judgement"]').first()).toBeVisible();
  await page.locator('#autonomy-summary').click();
  await expect(page.locator('input[name="autonomy-judgement"]').first()).toBeHidden();

  expect(await page.evaluate(key => ({
    saved: localStorage.getItem(key),
    done: document.querySelectorAll('#learning-steps li[data-done="true"]').length,
  }), progressKey)).toEqual(before);
});

test('collapsed and expanded missions fit a 320px viewport', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
  await expect(page.locator('#check-prediction')).toBeEnabled();
  await expect(page.locator('#deployment-summary')).toBeVisible();
  await expect(page.locator('#autonomy-summary')).toBeVisible();

  const fitsViewport = () => page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth);
  expect(await fitsViewport()).toBe(true);
  await page.locator('#deployment-summary').click();
  await page.locator('#autonomy-summary').click();
  await expect(page.locator('#architecture')).toBeVisible();
  await expect(page.locator('input[name="autonomy-judgement"]').first()).toBeVisible();
  expect(await fitsViewport()).toBe(true);
});
