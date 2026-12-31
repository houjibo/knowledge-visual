const {test, expect} = require('@playwright/test');

async function visit(page, width = 320) {
  await page.setViewportSize({width, height: 640});
  await page.goto('/computer/high/responsible-publishing.html');
  await expect(page).toHaveTitle(/负责任发布与传播实验室/);
}

async function chooseSchoolPlatform(page) {
  await page.locator('input[name="platform-choice"][value="school-platform"]').check();
  await page.locator('#check-platform').click();
}

async function correctDraftReview(page) {
  for (const field of ['source', 'privacy', 'authorization']) {
    await page.locator(`input[name="check-${field}"][value="fail"]`).check();
  }
  await page.locator('input[name="check-permission"][value="pass"]').check();
  await page.locator('#check-prepublish').click();
}

test('initial state is one compact platform mission with the later stages locked', async ({page}) => {
  await visit(page);
  await expect(page.locator('#mission-meter')).toHaveJSProperty('value', 0);
  await expect(page.locator('#mission-count')).toHaveText('0 / 3');
  await expect(page.locator('#platform-panel')).toBeVisible();
  await expect(page.locator('#platform-grid .platform-card')).toHaveCount(3);
  await expect(page.locator('#prepublish-panel')).toBeHidden();
  await expect(page.locator('#withdrawal-panel')).toBeHidden();
  await expect(page.locator('#safety-note')).toContainText('不联网');
  await expect(page.locator('#safety-note')).toContainText('不要输入真实个人信息');
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
  const cards = await page.locator('#platform-grid .platform-card').all();
  const lastChoice = await cards.at(-1).boundingBox();
  expect(lastChoice.y + lastChoice.height).toBeLessThanOrEqual(await page.evaluate(() => innerHeight));
  await cards[1].click();
  await expect(page.locator('input[name="platform-choice"][value="class-space"]')).toBeChecked();
});

test('correct choices unlock one stage at a time and update progress', async ({page}) => {
  await visit(page, 1280);
  await page.locator('input[name="platform-choice"][value="class-space"]').check();
  await page.locator('#check-platform').click();
  await expect(page.locator('#mission-count')).toHaveText('0 / 3');
  await expect(page.locator('#prepublish-panel')).toBeHidden();

  await chooseSchoolPlatform(page);
  await expect(page.locator('#mission-meter')).toHaveJSProperty('value', 1);
  await expect(page.locator('#mission-count')).toHaveText('1 / 3');
  await expect(page.locator('#prepublish-panel')).toBeVisible();
  await expect(page.locator('#prepublish-title')).toBeFocused();
  await page.locator('input[name="platform-choice"][value="personal-public"]').check();
  await expect(page.locator('#mission-count')).toHaveText('0 / 3');
  await expect(page.locator('#prepublish-panel')).toBeHidden();
  await chooseSchoolPlatform(page);
  await expect(page.locator('#mission-count')).toHaveText('1 / 3');
  await expect(page.locator('#prepublish-panel')).toBeVisible();
  await page.locator('input[name="check-source"][value="pass"]').check();
  await page.locator('input[name="check-privacy"][value="pass"]').check();
  await page.locator('input[name="check-authorization"][value="pass"]').check();
  await page.locator('input[name="check-permission"][value="pass"]').check();
  await page.locator('#check-prepublish').click();
  await expect(page.locator('#mission-count')).toHaveText('1 / 3');
  await expect(page.locator('#withdrawal-panel')).toBeHidden();

  await correctDraftReview(page);
  await expect(page.locator('#mission-meter')).toHaveJSProperty('value', 2);
  await expect(page.locator('#mission-count')).toHaveText('2 / 3');
  await expect(page.locator('#withdrawal-panel')).toBeVisible();
  await expect(page.locator('#withdrawal-title')).toBeFocused();
  await page.locator('input[name="withdrawal"][value="recall-everywhere"]').check();
  await page.locator('#check-withdrawal').click();
  await expect(page.locator('#mission-count')).toHaveText('2 / 3');
  await page.locator('input[name="withdrawal"][value="retract-original-copies-persist"]').check();
  await page.locator('#check-withdrawal').click();
  await expect(page.locator('#mission-meter')).toHaveJSProperty('value', 3);
  await expect(page.locator('#mission-count')).toHaveText('3 / 3');
  await expect(page.locator('#save-status')).toContainText('已保存');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('kv-computer-high-progress'))))
    .toEqual({'responsible-publishing': true});
});

test('keyboard and the 320px viewport retain the first platform choice', async ({page}) => {
  await visit(page);
  const school = page.locator('input[name="platform-choice"][value="school-platform"]');
  await school.focus();
  await page.keyboard.press('Space');
  await page.locator('#check-platform').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#prepublish-title')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(await page.evaluate(() => document.documentElement.clientWidth));
});
