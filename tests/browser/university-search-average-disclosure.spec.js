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
  await expect(page.locator('#weights-all')).toBeVisible();
  await expect(page.locator('#weight-inputs input')).toHaveCount(15);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBeNull();
});

test('later learning stages are optional keyboard disclosures and do not change practice state', async ({page}) => {
  await page.setViewportSize({width: 320, height: 760});
  await page.goto(topic);
  const storedBefore = await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
  const contribution = page.locator('#average-contribution-step');
  const general = page.locator('#average-general-step');
  const practice = page.locator('#average-practice-step');
  for (const step of [contribution, general, practice]) {
    await expect(step).toHaveJSProperty('open', false);
    await expect(step.locator('summary h2')).toBeVisible();
  }
  await expect(page.locator('#average-prediction')).toBeVisible();
  await expect(page.locator('#contribution-form')).toBeHidden();
  await expect(page.locator('#general-average-form')).toBeHidden();
  await expect(page.locator('#record-distribution')).toBeHidden();

  await page.locator('#weights-all').click();
  const firstWeight = await page.locator('#weight-1').inputValue();
  await contribution.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(contribution).toHaveJSProperty('open', true);
  await expect(page.locator('#contribution-form')).toBeVisible();
  expect(await page.locator('#weight-1').inputValue()).toBe(firstWeight);

  await general.locator('summary').first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#general-average-form')).toBeVisible();
  await practice.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#record-distribution')).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])))).toBe(storedBefore);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});

test('fragment URLs land on visible summaries for collapsed learning stages', async ({page}) => {
  for (const [fragment, stepId, contentId] of [
    ['contribution-title', '#average-contribution-step', '#contribution-form'],
    ['general-average-title', '#average-general-step', '#general-average-form'],
    ['practice-title', '#average-practice-step', '#record-distribution']
  ]) {
    await page.goto(topic + '#' + fragment);
    const step = page.locator(stepId);
    await expect(step.locator('summary h2').first()).toBeVisible();
    await expect(step).toHaveJSProperty('open', false);
    await expect(page.locator(contentId)).toBeHidden();
  }
});
