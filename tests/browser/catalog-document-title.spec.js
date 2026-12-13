const {test, expect} = require('@playwright/test');
const {titleCases} = require('./helpers/catalog-document-title');
const base = process.env.KV_PUBLISHED_BASE_URL || '';
const home = base || '/';

test('目录标题正常操作：三个结果与进入页面的文档标题一致', async ({page}) => {
  for (const item of titleCases) {
    for (const term of new Set([item.query, ...item.keywords])) {
      await page.goto(home);
      await page.getByRole('searchbox', {name: '关键词'}).fill(term);
      const result = page.locator(`#site-results a[href="${item.path}"]`);
      await expect(result.locator('strong')).toHaveText(item.title);
      await result.click();
      await expect(page).toHaveURL(new RegExp(item.path.replaceAll('.', '\\.') + '$'));
      await expect(page).toHaveTitle(item.title);
    }
  }
});

test('目录标题正常操作：导航别名和筛选可用，320像素键盘进入', async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  for (const item of titleCases) {
    await page.goto(home);
    await page.getByRole('combobox', {name: '学科', exact: true}).selectOption('ai');
    await page.getByRole('combobox', {name: '学段', exact: true}).selectOption(item.stage);
    await page.getByRole('searchbox', {name: '关键词'}).fill(item.alias);
    const result = page.locator(`#site-results a[href="${item.path}"]`);
    await expect(result.locator('strong')).toHaveText(item.title);
    await expect(result).toContainText(`人工智能 · ${item.stage === 'high' ? '高中' : '大学'}`);
    const bounds = await result.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await result.press('Enter');
    await expect(page).toHaveTitle(item.title);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
  }
});
