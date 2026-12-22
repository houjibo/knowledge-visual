import {expect, test} from '@playwright/test';

const topic = '/computer/uni/search-average.html';
const key = 'kv-topic-progress-v1';

test('assumptions use a keyboard disclosure and the challenge link opens weights without recording progress', async ({page}) => {
  await page.goto(topic);
  const assumptions = page.locator('details[aria-labelledby="rules-title"]');
  await expect(assumptions).not.toHaveAttribute('open', '');
  await expect(assumptions.locator('p').first()).toBeHidden();

  await assumptions.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(assumptions).toHaveAttribute('open', '');
  await expect(page.locator('#rules-title')).toBeVisible();
  await assumptions.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(assumptions).not.toHaveAttribute('open', '');

  await page.locator('#average-challenge-link').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#average-distribution$/);
  await expect(page.locator('#weight-inputs input')).toHaveCount(15);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});
