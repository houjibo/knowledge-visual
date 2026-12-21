const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
 ? new URL('chemistry/high/redox.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
 : '/chemistry/high/redox.html';
async function fill(page,i,ox,red,count){
 await page.locator('#rtCase').selectOption(String(i));
 await page.locator('#rtOxidant').selectOption(ox);await page.locator('#rtReductant').selectOption(red);
 await page.locator('#rtCount').fill(String(count));
}
for(const [i,ox,red,count] of [[0,'b','a',2],[1,'b','a',12],[2,'a','b',2]]){
 test('核对氧化还原与电子数 '+i,async({page})=>{
  await page.goto(path);await fill(page,i,ox,red,count);await page.locator('#rtCheck').click();
  await expect(page.locator('#rtFeedback')).toContainText('均正确');await expect(page.locator('#rtExplanation')).toBeVisible();
 });
}
test('试剂和电子数错误可订正',async({page})=>{
 await page.goto(path);await fill(page,0,'a','b',2);await page.locator('#rtCheck').click();
 await expect(page.locator('#rtFeedback')).toContainText('降低');
 await fill(page,0,'b','b',2);await page.locator('#rtCheck').click();await expect(page.locator('#rtFeedback')).toContainText('升高');
 await fill(page,0,'b','a',4);await page.locator('#rtCheck').click();await expect(page.locator('#rtFeedback')).toContainText('原子数');
 await page.locator('#rtReset').click();await expect(page.locator('#rtCount')).toHaveValue('');
});
test('窄屏键盘与脚本失败保留说明',async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto(path);
 const section=page.locator('#redoxTransfer');await section.scrollIntoViewIfNeeded();
 expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
 await page.locator('#rtOxidant').focus();await page.keyboard.press('Tab');await expect(page.locator('#rtReductant')).toBeFocused();
 await page.route('**/redox-transfer*.js',r=>r.abort());await page.reload();
 await expect(page.locator('#rtOxidant')).toBeDisabled();await expect(page.getByRole('heading',{name:'化合价变化与电子转移'})).toBeVisible();
});
