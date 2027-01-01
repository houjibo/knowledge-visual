const {test,expect}=require('@playwright/test'),path=require('node:path');
const published=process.env.KV_PUBLISHED_BASE_URL;
const topic=published?new URL('ai/uni/agent-environments.html',published.replace(/\/?$/,'/')).href:'/ai/uni/agent-environments.html';
const expected=[['human','optimal'],['both','neither'],['optimal','human','neither'],['neither','optimal','human'],['both','optimal']];
async function openRationalDetails(page){
  const details=page.locator('#rational-behavior-details');
  if(!(await details.evaluate(el=>el.open)))await details.locator('summary').click();
}
test('五个场景比较目标最优与示例人选，允许同时符合',async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
  await page.goto(topic);await openRationalDetails(page);await expect(page.locator('#rb-check')).toBeEnabled();
  const check=page.locator('#rb-check');
  for(const [i,answers] of expected.entries()){
    await page.locator('#rb-case').selectOption(String(i));
    await expect(page.locator('#rb-action')).toHaveValue('');
    await check.click();await expect(page.locator('#rb-status')).toContainText('请先选择');
    for(const [j,answer] of answers.entries()){
      await page.locator('#rb-action').selectOption(String(j));await page.locator('#rb-category').selectOption(answer);
      await check.press('Enter');await expect(page.locator('#rb-status')).toContainText('判断相符');
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_RATIONAL_BEHAVIOR==='1')await page.locator('#rational-behavior').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/rational-behavior-'+(info.project.name==='mobile'?320:1280)+'.png')});
});
test('错误判断可订正且切换场景清除旧答案',async({page})=>{
  await page.goto(topic);await openRationalDetails(page);await page.locator('#rb-action').selectOption('0');await page.locator('#rb-category').selectOption('both');
  await page.locator('#rb-check').click();await expect(page.locator('#rb-status')).toContainText('分别核对');
  await page.locator('#rb-category').selectOption('human');await page.locator('#rb-check').click();await expect(page.locator('#rb-status')).toContainText('判断相符');
  await page.locator('#rb-case').selectOption('1');await expect(page.locator('#rb-category')).toHaveValue('');
  await expect(page.locator('#agent-title')).toHaveText('恒温器');
});
test('扩展练习片段地址会展开比较内容',async({page})=>{
  await page.goto(topic+'#rational-behavior');
  await expect(page.locator('#rational-behavior-details')).toHaveJSProperty('open',true);
  await expect(page.locator('#rb-check')).toBeVisible();
});
test('模型失败时原智能体任务仍可使用',async({page})=>{
  test.skip(!!published,'故障注入仅在本地执行');
  await page.route('**/rational-behavior-model.js',r=>r.abort());await page.goto(topic);await openRationalDetails(page);
  await expect(page.locator('#rb-status')).toContainText('模型未加载');await expect(page.locator('#rb-check')).toBeDisabled();
  await expect(page.locator('#agent-form button[type=submit]')).toBeEnabled();
});
