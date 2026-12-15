const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='physics/uni/02-rigid-body.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('button',{name:'滚动运动学'}).click();
  await expect(page.getByRole('heading',{name:'斜面滚动的受力与加速度'})).toBeVisible();
}
async function check(page,direction,condition){
  await page.locator('#rd-direction').selectOption(direction);
  await page.locator('#rd-condition').selectOption(condition);
  await page.getByRole('button',{name:'核对受力预测'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('圆柱无滑动时比较静摩擦并计算加速度',async({page},info)=>{
  await open(page);
  await check(page,'down','yes');
  await expect(page.locator('#rd-direction')).toBeFocused();
  await check(page,'up','yes');
  await expect(page.locator('#rd-result')).toContainText('质心加速度 3.27 m/s²');
  await expect(page.locator('#rd-result')).toContainText('所需静摩擦 4.90 N');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_ROLLING_DYNAMICS==='1') await page.locator('#rd-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/rolling-dynamics-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
});
test('圆环静摩擦不足时撤销旧结果并订正',async({page})=>{
  await open(page);await check(page,'up','yes');
  await expect(page.locator('#rd-result')).toBeVisible();
  await page.locator('#rd-shape').selectOption('hoop');
  await expect(page.locator('#rd-result')).toBeHidden();
  await check(page,'up','yes');
  await expect(page.locator('#rd-condition')).toBeFocused();
  await check(page,'up','no');
  await expect(page.locator('#rd-result')).toContainText('滑动后的加速度还需要动摩擦条件');
  await page.locator('#rd-angle').selectOption('15');
  await check(page,'up','yes');
  await expect(page.locator('#rd-result')).toContainText('可无滑动滚动');
});
test('滚动动力学脚本故障保留运动学和文件发布入口',async({page})=>{
  if(base){await open(page);await check(page,'up','yes');await expect(page.locator('#rd-result')).toBeVisible();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await check(page,'up','yes');await expect(page.locator('#rd-result')).toBeVisible();
    }
    await page.route('**/rolling-dynamics-model.js',r=>r.abort());
    await page.goto(url);await page.getByRole('button',{name:'滚动运动学'}).click();
    await expect(page.getByRole('button',{name:'核对受力预测'})).toBeDisabled();
    await expect(page.locator('#rw-lab')).toBeVisible();
  }finally{await server.close();}
});
