const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/middle/linear-function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/middle/linear-function.html';
async function select(page,values){
  for(const [id,v] of Object.entries(values)) await page.locator('#le'+id).selectOption(String(v));
}
for(const [index,yes,no] of [[0,0,1],[1,2,3],[2,1,3]]){
  test('核对一次方程的表达式和数对 '+index,async({page})=>{
    await page.goto(path);
    await page.locator('#linear-equation-summary').click();
    await select(page,{Case:index,Rule:index,Yes:yes,No:no,Vertical:'many'});
    await page.locator('#leCheck').click();
    await expect(page.locator('#leFeedback')).toContainText('均正确');
    await expect(page.locator('#leExplanation')).toContainText('直线上的一点');
  });
}
test('错误数对和竖直直线有订正反馈',async({page})=>{
  await page.goto(path);
  await page.locator('#linear-equation-summary').click();
  await page.locator('#leCheck').click();
  await expect(page.locator('#leFeedback')).toContainText('完整选择');
  await select(page,{Rule:0,Yes:1,No:0,Vertical:'one'});
  await page.locator('#leCheck').click();
  await expect(page.locator('#leFeedback')).toContainText('分别代入');
  await select(page,{Yes:0,No:1});
  await page.locator('#leCheck').click();
  await expect(page.locator('#leFeedback')).toContainText('多个 y');
});
test('切换和重做清除旧判断',async({page})=>{
  await page.goto(path);
  await page.locator('#linear-equation-summary').click();
  await select(page,{Rule:0,Yes:0,No:1,Vertical:'many'});
  await page.locator('#leCheck').click();
  await select(page,{Case:2});
  await expect(page.locator('#leExplanation')).toBeHidden();
  await expect(page.locator('#leYes')).toHaveValue('');
  await select(page,{Rule:2});
  await page.locator('#leReset').click();
  await expect(page.locator('#leRule')).toHaveValue('');
});
test('窄屏键盘和脚本失败保留说明',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(path);
  await page.locator('#linear-equation-summary').click();
  const section=page.locator('#linearEquationLink');
  await section.scrollIntoViewIfNeeded();
  expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
  await page.locator('#leRule').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await expect(page.locator('#leYes')).toBeFocused();
  await page.route('**/linear-equation-link*.js',r=>r.abort());
  await page.reload();
  await page.locator('#linear-equation-summary').click();
  await expect(page.locator('#leRule')).toBeDisabled();
  await expect(page.getByRole('heading',{name:'一次函数与二元一次方程'})).toBeVisible();
});
