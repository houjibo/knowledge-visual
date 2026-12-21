const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
 ? new URL('math/middle/quadratic-function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
 : '/math/middle/quadratic-function.html';
async function fill(page,{i,choice,l='',u=''}){
  await page.locator('#qrCase').selectOption(String(i));
  await page.locator('#qrChoice').selectOption(choice);
  if(i!==3) await page.locator('#qrLower').fill(l);
  if(i<2) await page.locator('#qrUpper').fill(u);
}
const cases=[
 {i:0,choice:'bracket',l:'1.4',u:'1.5'},
 {i:1,choice:'bracket',l:'-1.5',u:'-1.4'},
 {i:2,choice:'exact',l:'1'},
 {i:3,choice:'none'}
];
for(const c of cases) test('核对抛物线的解 '+c.i,async({page})=>{
  await page.goto(path);await fill(page,c);await page.locator('#qrCheck').click();
  await expect(page.locator('#qrFeedback')).toContainText('均正确');
  await expect(page.locator('#qrExplanation')).toBeVisible();
});
test('区间与相切错误可订正',async({page})=>{
  await page.goto(path);await fill(page,{i:0,choice:'bracket',l:'1.2',u:'1.3'});
  await page.locator('#qrCheck').click();await expect(page.locator('#qrFeedback')).toContainText('异号');
  await page.locator('#qrLower').fill('1.4');await page.locator('#qrUpper').fill('1.5');
  await page.locator('#qrCheck').click();await expect(page.locator('#qrExplanation')).toBeVisible();
  await fill(page,{i:2,choice:'exact',l:'0'});await page.locator('#qrCheck').click();
  await expect(page.locator('#qrFeedback')).toContainText('相切');
  await page.locator('#qrReset').click();await expect(page.locator('#qrLower')).toHaveValue('');
});
test('窄屏键盘与脚本失败保留说明',async({page})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(path);
  const section=page.locator('#quadraticRoots');await section.scrollIntoViewIfNeeded();
  expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
  await page.locator('#qrLower').focus();await page.keyboard.press('Tab');await expect(page.locator('#qrUpper')).toBeFocused();
  await page.route('**/quadratic-roots*.js',r=>r.abort());await page.reload();
  await expect(page.locator('#qrLower')).toBeDisabled();await expect(page.getByRole('heading',{name:'从抛物线读方程的近似解'})).toBeVisible();
});
