const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
 ? new URL('physics/uni/mechanics.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
 : '/physics/uni/mechanics.html';
async function fill(page,values){
 for(const [id,v] of Object.entries(values)){
   const field=page.locator('#sw'+id);
   if(id==='Case'||id==='Sign') await field.selectOption(String(v));
   else await field.fill(String(v));
 }
}
const cases=[
 {Case:0,X:6,Y:0,Work:6,Sign:'positive',Scaled:12},
 {Case:1,X:12,Y:-12,Work:0,Sign:'zero',Scaled:0},
 {Case:2,X:-6,Y:4,Work:-2,Sign:'negative',Scaled:-4},
 {Case:3,X:0,Y:8,Work:8,Sign:'positive',Scaled:16}
];
async function openWork(page){await page.goto(path);await page.locator('#mechanics-work > summary').click();}
for(const [i,values] of cases.entries()){
 test('计算二维恒力分量功和倍增关系 '+i,async({page})=>{
   await openWork(page);await fill(page,values);await page.locator('#swCheck').click();
   await expect(page.locator('#swFeedback')).toContainText('均正确');
   await expect(page.locator('#swExplanation')).toBeVisible();
 });
}
test('缺失、分量、总功、符号和倍增错误可订正',async({page})=>{
 await openWork(page);await page.locator('#swCheck').click();
 await expect(page.locator('#swFeedback')).toContainText('完整填写');
 await fill(page,{X:2,Y:0,Work:6,Sign:'positive',Scaled:12});await page.locator('#swCheck').click();
 await expect(page.locator('#swFeedback')).toContainText('分量相乘');
 await fill(page,{X:6,Work:5});await page.locator('#swCheck').click();
 await expect(page.locator('#swFeedback')).toContainText('相加');
 await fill(page,{Work:6,Sign:'negative'});await page.locator('#swCheck').click();
 await expect(page.locator('#swFeedback')).toContainText('正负');
 await fill(page,{Sign:'positive',Scaled:6});await page.locator('#swCheck').click();
 await expect(page.locator('#swFeedback')).toContainText('加倍');
});
test('切换和重做清除旧结果',async({page})=>{
 await openWork(page);await fill(page,cases[0]);await page.locator('#swCheck').click();
 await fill(page,{Case:1});await expect(page.locator('#swExplanation')).toBeHidden();
 await expect(page.locator('#swWork')).toHaveValue('');
 await fill(page,{X:12});await page.locator('#swReset').click();await expect(page.locator('#swX')).toHaveValue('');
});
test('窄屏键盘和脚本失败保留说明',async({page})=>{
 await page.setViewportSize({width:320,height:800});await openWork(page);
 const section=page.locator('#scalarWork');await section.scrollIntoViewIfNeeded();
 expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
 await page.locator('#swX').focus();await page.keyboard.press('Tab');await expect(page.locator('#swY')).toBeFocused();
 await page.route('**/scalar-work*.js',r=>r.abort());await page.reload();
 await expect(page.locator('#swX')).toBeDisabled();await page.locator('#mechanics-work > summary').click();await expect(page.getByRole('heading',{name:'二维恒力做功与标量积'})).toBeVisible();
});
