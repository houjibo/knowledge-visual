const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
 ? new URL('math/middle/quadratic-function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
 : '/math/middle/quadratic-function.html';
const cases=[
 {ys:[4,1,0,1,4],h:0,o:'up'},
 {ys:[-15,-5,1,3,1],h:1,o:'down'},
 {ys:[1,-1,1,7,17],h:-1,o:'up'}
];
async function fill(p,i){
 const c=cases[i];await p.locator('#qpCase').selectOption(String(i));
 for(const [j,y] of c.ys.entries())await p.locator('#qpY'+j).fill(String(y));
 await p.locator('#qpAxis').fill(String(c.h));await p.locator('#qpOpening').selectOption(c.o);
}
for(let i=0;i<3;i++)test('核对二次函数描点与性质 '+i,async({page})=>{
 await page.goto(path);await fill(page,i);await page.locator('#qpCheck').click();
 await expect(page.locator('#qpFeedback')).toContainText('均正确');await expect(page.locator('#qpExplanation')).toBeVisible();
 await expect(page.locator('#qpGraph polyline')).toHaveCount(1);
});
test('描点、对称轴与开口错误可订正',async({page})=>{
 await page.goto(path);await fill(page,1);
 await page.locator('#qpY0').fill('0');await page.locator('#qpCheck').click();await expect(page.locator('#qpFeedback')).toContainText('代入');
 await page.locator('#qpY0').fill('-15');await page.locator('#qpAxis').fill('0');await page.locator('#qpCheck').click();await expect(page.locator('#qpFeedback')).toContainText('对称点');
 await page.locator('#qpAxis').fill('1');await page.locator('#qpOpening').selectOption('up');await page.locator('#qpCheck').click();await expect(page.locator('#qpFeedback')).toContainText('系数');
 await page.locator('#qpOpening').selectOption('down');await page.locator('#qpCheck').click();await expect(page.locator('#qpExplanation')).toBeVisible();
 await page.locator('#qpReset').click();await expect(page.locator('#qpY0')).toHaveValue('');await expect(page.locator('#qpExplanation')).toBeHidden();
});
test('窄屏键盘与脚本失败保留说明',async({page})=>{
 await page.setViewportSize({width:320,height:800});await page.goto(path);
 const section=page.locator('#quadraticPlot');await section.scrollIntoViewIfNeeded();
 expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
 await page.locator('#qpY0').focus();await page.keyboard.press('Tab');await expect(page.locator('#qpY1')).toBeFocused();
 await page.route('**/quadratic-plot*.js',r=>r.abort());await page.reload();
 await expect(page.locator('#qpY0')).toBeDisabled();await expect(page.getByRole('heading',{name:'二次函数描点与对称轴'})).toBeVisible();
});
