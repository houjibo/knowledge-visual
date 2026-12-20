const {test,expect}=require('@playwright/test');
const topic=process.env.KV_PUBLISHED_BASE_URL
  ?new URL('science/materials.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  :'/science/materials.html';
async function fill(page,start,end,length){
  await page.locator('#obs-color').fill('蓝色');
  await page.locator('#obs-shape').fill('长方形');
  await page.locator('#obs-start').fill(String(start));
  await page.locator('#obs-end').fill(String(end));
  await page.locator('#obs-length').fill(String(length));
  await page.locator('#obs-method').selectOption('drawing');
  await page.locator('#obs-submit').click();
}
test('ruler readings and observation are recorded after correction',async({page})=>{
  await page.goto(topic);
  await page.locator('#obs-submit').click();
  await expect(page.locator('#feedback')).toContainText('请填写');
  await fill(page,3,11,11);
  await expect(page.locator('#feedback')).toContainText('终点刻度减去起点刻度');
  await page.locator('#obs-length').fill('8');
  await page.locator('#obs-submit').click();
  await expect(page.locator('#record-text')).toContainText('边长 8 cm');
  await expect(page.locator('#record')).toBeVisible();
  await page.locator('#obs-color').fill('白色');
  await expect(page.locator('#record')).toBeHidden();
});
test('reversed readings are rejected and oral records remain unverified',async({page})=>{
  await page.goto(topic);
  await fill(page,11,3,8);
  await expect(page.locator('#feedback')).toContainText('终点应大于起点');
  await page.locator('#obs-start').fill('0');
  await page.locator('#obs-end').fill('8');
  await page.locator('#obs-method').selectOption('oral');
  await page.locator('#obs-submit').click();
  await expect(page.locator('#record-text')).toContainText('选择口述');
  await expect(page.locator('#record')).toContainText('教师');
});
test('missing model prevents a false record',async({page})=>{
  await page.route('**/observation-record-model.js',route=>route.abort());
  await page.goto(topic);
  await expect(page.locator('#feedback')).toContainText('加载失败');
  await expect(page.locator('#obs-submit')).toBeDisabled();
});
test('keyboard and direct files support narrow observation records',async({page})=>{
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL),'local file check');
  const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
  await page.setViewportSize({width:320,height:900});
  await page.goto(pathToFileURL(resolve(__dirname,'../../science/materials.html')).href);
  await fill(page,0,8,8);
  await page.locator('#obs-submit').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#record')).toBeVisible();
  expect(await page.locator('#observation-record').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
});
