const {test, expect} = require('@playwright/test');
test.beforeEach(async ({page}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:760});
  const path = 'chemistry/middle/06-equation.html';
  await page.goto(process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/' + path);
  await page.getByRole('link',{name:'用性质和反应证据推断组成'}).click();
  await expect(page.getByRole('heading',{name:'用性质和反应证据推断组成'})).toBeVisible();
});
async function answer(page, identity, evidence) {
  await page.getByLabel('在给定候选中，样品是什么？').selectOption(identity);
  await page.getByLabel('由候选化学式可知哪些元素？').selectOption(identity);
  await page.getByLabel('判断依据',{exact:true}).selectOption(evidence);
}
test('依据导电性与反应区分候选，错误可订正', async ({page}) => {
  await page.getByLabel('选择样品').selectOption('1');
  await expect(page.locator('#propertyGas')).toContainText('CO₂');
  await answer(page,'salt','both');
  const check = page.getByRole('button',{name:'核对证据推断'});
  await check.press('Enter'); await expect(page.locator('#propertyFeedback')).toContainText('排查');
  await answer(page,'carbonate','both');
  await check.press('Space'); await expect(page.locator('#propertyFeedback')).toContainText('Na、C、O');
  await page.getByLabel('选择样品').selectOption('2');
  await expect(page.getByLabel('判断依据',{exact:true})).toHaveValue('');
  await answer(page,'sugar','both'); await check.click();
  await expect(page.locator('#propertyFeedback')).toContainText('C、H、O');
});
test('只有溶解记录时保留证据不足，窄屏可操作', async ({page}) => {
  await page.getByLabel('选择样品').selectOption('3');
  await answer(page,'unknown','solubility');
  await page.getByRole('button',{name:'核对证据推断'}).click();
  await expect(page.locator('#propertyFeedback')).toContainText('无法');
  expect(await page.locator('#propertyInference').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
test('模型加载失败时禁用推断', async ({page}) => {
  await page.route('**/property-inference-model.js',route => route.abort()); await page.reload();
  await expect(page.locator('#propertyFeedback')).toContainText('模型未加载');
  await expect(page.getByRole('button',{name:'核对证据推断'})).toBeDisabled();
});
