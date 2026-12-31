const {test,expect}=require('@playwright/test');
const pagePath=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/middle/linear-function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/middle/linear-function.html';
async function fill(page,values){
  for(const [id,value] of Object.entries(values)) await page.locator('#lg'+id).selectOption(String(value));
}
const cases=[
  {Case:0,X1:0,Y1:1,X2:1,Y2:3,Trend:'increase',Proportional:'no'},
  {Case:1,X1:0,Y1:2,X2:2,Y2:0,Trend:'decrease',Proportional:'no'},
  {Case:2,X1:-2,Y1:-4,X2:0,Y2:0,Trend:'increase',Proportional:'yes'},
  {Case:3,X1:-1,Y1:2,X2:1,Y2:-2,Trend:'decrease',Proportional:'yes'},
];
for(const [index,values] of cases.entries()){
  test('一次函数描点与性质情境 '+index,async({page})=>{
    await page.goto(pagePath);
    await page.locator('#linear-graph-summary').click();
    await fill(page,values);
    await page.locator('#lgCheck').click();
    await expect(page.locator('#lgFeedback')).toHaveText('两点和性质均正确。');
    await expect(page.locator('#lgExplanation')).toBeVisible();
    await expect(page.locator('#lgGraph')).toHaveAttribute('aria-label','已核对的一次函数直线及所选点');
  });
}
test('缺失坐标、相同横坐标和错误性质有反馈',async({page})=>{
  await page.goto(pagePath);
  await page.locator('#linear-graph-summary').click();
  await page.locator('#lgCheck').click();
  await expect(page.locator('#lgFeedback')).toHaveText('请完整选择两个点的坐标。');
  await fill(page,{X1:0,Y1:1,X2:0,Y2:1});
  await page.locator('#lgCheck').click();
  await expect(page.locator('#lgFeedback')).toHaveText('两个点的横坐标应不同。');
  await fill(page,{X2:1,Y2:3,Trend:'decrease',Proportional:'no'});
  await page.locator('#lgCheck').click();
  await expect(page.locator('#lgFeedback')).toContainText('变化方向');
  await fill(page,{Trend:'increase',Proportional:'yes'});
  await page.locator('#lgCheck').click();
  await expect(page.locator('#lgFeedback')).toContainText('截距');
});
test('切换关系式和重新描点清除旧反馈',async({page})=>{
  await page.goto(pagePath);
  await page.locator('#linear-graph-summary').click();
  await fill(page,cases[0]);
  await page.locator('#lgCheck').click();
  await fill(page,{Case:1});
  await expect(page.locator('#lgExplanation')).toBeHidden();
  await expect(page.locator('#lgX1')).toHaveValue('');
  await fill(page,{X1:0,Y1:2});
  await page.locator('#lgReset').click();
  await expect(page.locator('#lgY1')).toHaveValue('');
});
test('窄屏键盘操作与网格预览',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(pagePath);
  await page.locator('#linear-graph-summary').click();
  const section=page.locator('#linearGraph');
  await section.scrollIntoViewIfNeeded();
  await expect(section).toBeVisible();
  expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
  await page.locator('#lgX1').focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#lgGraph circle')).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.locator('#lgY1')).toBeFocused();
});
test('脚本不可用时保留原页面与说明',async({page})=>{
  await page.route('**/linear-graph*.js',route=>route.abort());
  await page.goto(pagePath);
  await page.locator('#linear-graph-summary').click();
  await expect(page.getByRole('heading',{name:'描点并判断一次函数图像'})).toBeVisible();
  await expect(page.locator('#lgX1')).toBeDisabled();
  await expect(page.locator('#lgCase')).toBeDisabled();
});
