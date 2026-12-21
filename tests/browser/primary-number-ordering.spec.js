const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'math/topics/numbers-within-10000/index.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'练习多个数的排序和比较理由'}).click();
  await expect(page.getByRole('heading',{name:'万以内数排序'})).toBeVisible();
});
async function choose(page, indexes) {
  for (const i of indexes) await page.locator('#orderCards button').nth(i).click();
}
test('相同数各占一张卡，排序可撤回并核对数位理由', async ({page}) => {
  const check = page.getByRole('button',{name:'核对排序和理由'}), feedback = page.locator('#orderFeedback');
  await check.click(); await expect(feedback).toContainText('先选完');
  await choose(page,[0,1,2,3]); await check.click(); await expect(feedback).toContainText('顺序还不对');
  await page.getByRole('button',{name:'重新排序'}).click();
  await choose(page,[3,0,2,1]);
  await page.getByRole('button',{name:'撤回一张'}).click();
  await expect(page.locator('#orderAnswer')).toHaveText('2299 → 2304 → 2304');
  await choose(page,[1]);
  await page.getByLabel('A 与 B 的关系').selectOption('<');
  await page.getByLabel('比较理由').selectOption('百位');
  await check.press('Enter'); await expect(feedback).toContainText('第一个不同');
  await page.getByLabel('比较理由').selectOption('十位');
  await check.press('Space'); await expect(feedback).toContainText('都已核对');
});
test('切换方向与组别清空旧答案，位数和相等分别判断', async ({page}) => {
  await page.getByLabel('选择一组数').selectOption('1');
  await page.getByLabel('排序方向').selectOption('desc');
  await choose(page,[3,2,1,0]);
  await page.getByLabel('A 与 B 的关系').selectOption('<');
  await page.getByLabel('比较理由').selectOption('length');
  await page.getByRole('button',{name:'核对排序和理由'}).click();
  await expect(page.locator('#orderFeedback')).toContainText('正确');
  await page.getByLabel('选择一组数').selectOption('3');
  await expect(page.locator('#orderAnswer')).toHaveText('尚未选择');
  await expect(page.getByLabel('比较理由')).toHaveValue('');
  await choose(page,[3,2,0,1]);
  await page.getByLabel('A 与 B 的关系').selectOption('=');
  await page.getByLabel('比较理由').selectOption('same');
  await page.getByRole('button',{name:'核对排序和理由'}).click();
  await expect(page.locator('#orderFeedback')).toContainText('正确');
  expect(await page.locator('#numberOrdering').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
test('模型加载失败时禁止核对并保留说明', async ({page}) => {
  await page.route('**/ordering-model.js',route => route.abort()); await page.reload();
  await expect(page.locator('#orderFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'核对排序和理由'})).toBeDisabled();
});
