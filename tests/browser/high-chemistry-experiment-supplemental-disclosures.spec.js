const {test, expect} = require('@playwright/test');

const topic = 'chemistry/high/12-experiment.html';
const base = process.env.KV_PUBLISHED_BASE_URL;
const url = base ? new URL(topic, base.replace(/\/?$/, '/')).href : '/' + topic;

async function visit(page, info, fragment = '') {
  if (info.project.name === 'mobile') await page.setViewportSize({width: 320, height: 760});
  await page.goto(url + fragment);
}

test('the two follow-up labs start collapsed while the five primary modes remain available', async ({page}, info) => {
  await visit(page, info);
  await expect(page.getByRole('tablist', {name: '化学实验模式'}).getByRole('tab')).toHaveCount(5);
  await expect(page.getByRole('tabpanel').getByRole('heading', {name: /氯气制备实验/})).toBeVisible();
  for (const id of ['inquiryDisclosure', 'separationDisclosure']) {
    const details = page.locator('#' + id);
    await expect(details).toHaveCount(1);
    await expect(details).toHaveJSProperty('open', false);
    await expect(details.locator('summary')).toBeVisible();
  }
  await expect(page.locator('#inquiryProcess')).toBeHidden();
  await expect(page.locator('#separationBalance')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
  for (const id of ['#inquiryDisclosure summary', '#separationDisclosure summary']) {
    const bounds = await page.locator(id).boundingBox();
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  }
});

test('native summaries toggle both activities with Enter and Space', async ({page}, info) => {
  await visit(page, info);
  const inquiry = page.locator('#inquiryDisclosure summary');
  await inquiry.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#inquiryDisclosure')).toHaveJSProperty('open', true);
  await expect(page.locator('#inquiryProcess')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#inquiryDisclosure')).toHaveJSProperty('open', false);
  const separation = page.locator('#separationDisclosure summary');
  await separation.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#separationDisclosure')).toHaveJSProperty('open', true);
  await expect(page.locator('#separationBalance')).toBeVisible();
});

test('visible shortcuts open and focus the matching follow-up section', async ({page}, info) => {
  await visit(page, info);
  await page.getByRole('link', {name: '从问题到证据的化学探究'}).click();
  await expect(page.locator('#inquiryDisclosure')).toHaveJSProperty('open', true);
  await expect(page.locator('#inquiryProcess')).toBeVisible();
  await expect(page.locator('#inquiryProcessTitle')).toBeFocused();
  await expect(page).toHaveURL(/#inquiryProcess$/);

  await page.getByRole('link', {name: '用质量记录核对分离方案'}).click();
  await expect(page.locator('#separationDisclosure')).toHaveJSProperty('open', true);
  await expect(page.locator('#separationBalance')).toBeVisible();
  await expect(page.locator('#sepTitle')).toBeFocused();
  await expect(page).toHaveURL(/#separationBalance$/);
});

test('direct fragments reveal and focus their corresponding activity', async ({page}, info) => {
  await visit(page, info, '#separationBalance');
  await expect(page.locator('#separationDisclosure')).toHaveJSProperty('open', true);
  await expect(page.locator('#separationBalance')).toBeVisible();
  await expect(page.locator('#sepTitle')).toBeFocused();
  await expect(page.locator('#inquiryDisclosure')).toHaveJSProperty('open', false);
});
