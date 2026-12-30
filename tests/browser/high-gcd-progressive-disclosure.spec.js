const {test, expect} = require('@playwright/test');

const topic = '/computer/high/gcd-algorithm.html';
const progressKey = 'kv-computer-high-progress';
const choices = {
  '#block-condition': 'while-b-nonzero',
  '#block-remainder': 'save-remainder',
  '#block-update-a': 'assign-old-b',
  '#block-update-b': 'assign-remainder',
  '#block-output': 'return-a'
};

async function construct(page) {
  for (const [selector, value] of Object.entries(choices)) await page.locator(selector).selectOption(value);
  const check = page.locator('#check-construction');
  await check.scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await check.click();
  await expect(page.locator('#construction-status')).toContainText('步骤正确');
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  await expect(check).toBeFocused();
}

async function finishRun(page, a, b, prediction) {
  await page.locator('#number-a').fill(String(a));
  await page.locator('#number-b').fill(String(b));
  await page.locator('#prediction').fill(String(prediction));
  await page.locator('#check-prediction').click();
  await expect(page.locator('#prediction-status')).toContainText('预测正确');
  const runAll = page.locator('#run-all');
  await runAll.scrollIntoViewIfNeeded();
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await runAll.click();
  await expect(page.locator('#run-summary')).toContainText(`最大公约数为 ${prediction}`);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  await expect(runAll).toBeFocused();
}

test('later stages begin collapsed and opening them does not write progress', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  await page.goto(topic);
  for (const id of ['gcd-representation-stage', 'gcd-verification-stage', 'gcd-efficiency-stage', 'gcd-risk-stage', 'gcd-course-basis']) {
    await expect(page.locator(`#${id}`)).not.toHaveAttribute('open');
  }
  await expect(page.locator('#learning-steps')).toBeVisible();
  await expect(page.locator('#progress-status')).toContainText('尚未记录完成');
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
  const representation = page.locator('#gcd-representation-stage');
  await representation.locator('summary').focus();
  await page.keyboard.press('Space');
  await expect(representation).toHaveAttribute('open', '');
  await expect(representation.locator('summary')).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), progressKey)).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('construction, two completed traces and comparison reveal the next learning stages', async ({page}) => {
  await page.goto(topic);
  const constructionButton = page.locator('#check-construction');
  await construct(page);
  await expect(page.locator('#gcd-representation-stage')).toHaveAttribute('open', '');
  await expect(page.locator('#gcd-verification-stage')).toHaveAttribute('open', '');
  await expect(page.locator('#gcd-efficiency-stage')).not.toHaveAttribute('open');
  await expect(page.locator('#gcd-risk-stage')).not.toHaveAttribute('open');
  await expect(constructionButton).toBeFocused();

  await finishRun(page, 252, 105, 21);
  await expect(page.locator('#gcd-efficiency-stage')).not.toHaveAttribute('open');
  await finishRun(page, 0, 28, 28);
  await expect(page.locator('#gcd-efficiency-stage')).toHaveAttribute('open', '');
  await page.locator('#number-a').fill('987');
  await page.locator('#number-b').fill('1');
  await page.locator('#compare').click();
  await expect(page.locator('#gcd-risk-stage')).toHaveAttribute('open', '');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey)).toBeNull();
});

test('missing algorithm model leaves all instructional sections readable', async ({page}) => {
  await page.route('**/gcd-algorithm-model.js', route => route.abort());
  await page.goto(topic);
  for (const id of ['representation-title', 'verify-title', 'compare-title', 'risk-title', 'basis-title']) {
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await expect(page.locator('#gcd-representation-stage')).toHaveCount(0);
});
