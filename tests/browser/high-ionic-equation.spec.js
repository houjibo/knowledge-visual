const {test,expect}=require('@playwright/test');
const path=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('chemistry/high/ionic-reactions.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/chemistry/high/ionic-reactions.html';
async function select(page,values){
  for(const [id,value] of Object.entries(values)) await page.locator('#ie'+id).selectOption(String(value));
}
for(const index of [0,1,2]){
  test('核对净离子式与旁观离子 '+index,async({page})=>{
    await page.goto(path);
    await select(page,{Case:index,Net:index,Spectators:index,Reason:'unchanged'});
    await page.locator('#ieCheck').click();
    await expect(page.locator('#ieFeedback')).toContainText('均正确');
    await expect(page.locator('#ieExplanation')).toContainText('总电荷守恒');
  });
}
test('缺失和错误选择提供订正反馈',async({page})=>{
  await page.goto(path);
  await page.locator('#ieCheck').click();
  await expect(page.locator('#ieFeedback')).toContainText('先选择');
  await select(page,{Net:1,Spectators:0,Reason:'unchanged'});
  await page.locator('#ieCheck').click();
  await expect(page.locator('#ieFeedback')).toContainText('原子与电荷');
  await select(page,{Net:0,Spectators:1});
  await page.locator('#ieCheck').click();
  await expect(page.locator('#ieFeedback')).toContainText('数量相同');
  await select(page,{Spectators:0,Reason:'all'});
  await page.locator('#ieCheck').click();
  await expect(page.locator('#ieFeedback')).toContainText('保持原有形式');
});
test('切换和重做清除旧结论',async({page})=>{
  await page.goto(path);
  await select(page,{Net:0,Spectators:0,Reason:'unchanged'});
  await page.locator('#ieCheck').click();
  await select(page,{Case:2});
  await expect(page.locator('#ieExplanation')).toBeHidden();
  await expect(page.locator('#ieNet')).toHaveValue('');
  await expect(page.locator('#ieFull')).toContainText('Ca²⁺');
  await select(page,{Net:2});
  await page.locator('#ieReset').click();
  await expect(page.locator('#ieNet')).toHaveValue('');
});
test('窄屏键盘与脚本失败保留说明',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(path);
  const section=page.locator('#ionicEquationTask');
  await section.scrollIntoViewIfNeeded();
  expect(await section.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
  await page.locator('#ieNet').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await expect(page.locator('#ieSpectators')).toBeFocused();
  await page.route('**/ionic-equation*.js',r=>r.abort());
  await page.reload();
  await expect(page.locator('#ieNet')).toBeDisabled();
  await expect(page.getByRole('heading',{name:'从完整离子式得到净离子式'})).toBeVisible();
});
