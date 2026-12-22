const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='physics/uni/mechanics.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function predict(page,x,e,force,allowed){
  await page.locator('#potential-position').selectOption(x);
  await page.locator('#potential-energy').selectOption(e);
  await page.locator('#potential-force').selectOption(force);
  await page.locator('#potential-allowed').selectOption(allowed);
  await page.locator('#potential-check').click();
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('势能斜率与可达性预测对应图和数值',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);await page.locator('#mechanics-potential > summary').click();
  await expect(page.locator('#potential-graph path')).toHaveCount(1);
  await predict(page,'0.25','2','positive','yes');
  await expect(page.locator('#potential-feedback')).toContainText('订正');
  await expect(page.locator('#potential-result')).toBeHidden();
  await predict(page,'0.25','2','negative','yes');
  await expect(page.locator('#potential-values')).toContainText('F = -');
  await expect(page.locator('#potential-roots')).toContainText('E = U');
  await expect(page.locator('#potential-regime')).toContainText('低于势垒');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_POTENTIAL==='1')await page.locator('.potential-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/potential-diagram-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#potential-energy').selectOption('4');
  await expect(page.locator('#potential-result')).toBeHidden();
  expect(errors).toEqual([]);
});
test('势垒平衡、禁止区与越过势垒分别判断',async({page})=>{
  await page.goto(url);await page.locator('#mechanics-potential > summary').click();
  await predict(page,'0.6666666666666666','4','zero','yes');
  await expect(page.locator('#potential-regime')).toContainText('不稳定平衡');
  await predict(page,'0.5','0','negative','no');
  await expect(page.locator('#potential-values')).toContainText('禁止');
  await predict(page,'1','6','positive','yes');
  await expect(page.locator('#potential-regime')).toContainText('连通');
  await page.locator('[data-mode="energy"]').click();
  await expect(page.locator('#energySwitch')).toBeVisible();
});
test('文件和发布子路径保留势能交互',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await page.locator('#mechanics-potential > summary').click();
      await predict(page,'0','0','zero','yes');
      await expect(page.locator('#potential-feedback')).toContainText('预测正确');
    }
  }finally{await server.close();}
});
test('模型缺失时原能量练习仍可用',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/potential-diagram-model.js',r=>r.abort());
  await page.goto(url);await page.locator('#mechanics-potential > summary').click();
  await expect(page.locator('#potential-check')).toBeDisabled();
  await expect(page.locator('#potential-feedback')).toContainText('暂不可用');
  await page.locator('[data-mode="energy"]').click();
  await expect(page.locator('#energySwitch')).toBeVisible();
});
