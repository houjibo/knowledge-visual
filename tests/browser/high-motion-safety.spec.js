const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='physics/high/motion.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function fill(page,plan,reason='both'){
  await page.locator('#ms-plan').selectOption(plan);
  await page.locator('#ms-reason').selectOption(reason);
  await page.getByRole('button',{name:'核对安全计划'}).press('Enter');
}
test.beforeEach(async({page},info)=>{if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});});
test('比较反应和制动距离并订正安全计划',async({page},info)=>{
  await page.goto(url);
  await expect(page.getByRole('button',{name:'核对安全计划'})).toBeEnabled();
  await fill(page,'review');await expect(page.locator('#ms-plan')).toHaveAttribute('aria-invalid','true');
  await fill(page,'adjust','brake');await expect(page.locator('#ms-reason')).toHaveAttribute('aria-invalid','true');
  await fill(page,'adjust');await expect(page.locator('#ms-working')).toContainText('总计 8 m');
  await expect(page.locator('#ms-conclusion')).toContainText('-1 m');
  const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
  expect(geometry.width).toBe(geometry.scroll);
  if(process.env.KV_CAPTURE_MOTION_SAFETY==='1') await page.locator('#ms-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/motion-safety-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#ms-scene').selectOption('far');
  await expect(page.locator('#ms-result')).toBeHidden();
  await fill(page,'review');await expect(page.locator('#ms-conclusion')).toContainText('4 m');
  await expect(page.locator('#ms-conclusion')).toContainText('教师核查');
});
test('六种条件分别核对，改速度后清除旧结论',async({page})=>{
  await page.goto(url);
  for(const [scene,speed,plan] of [['near',2,'review'],['near',4,'adjust'],['near',6,'adjust'],
    ['far',2,'review'],['far',4,'review'],['far',6,'adjust']]){
    await page.locator('#ms-scene').selectOption(scene);
    await page.locator('#ms-speed').selectOption(String(speed));
    await expect(page.locator('#ms-result')).toBeHidden();
    await fill(page,plan);await expect(page.locator('#ms-result')).toBeVisible();
  }
  await page.getByRole('button',{name:'重做本情境'}).press('Enter');
  await expect(page.locator('#ms-plan')).toBeFocused();
  await expect(page.locator('#ms-result')).toBeHidden();
});
test('故障保留原有图像并支持文件与发布路径',async({page})=>{
  if(base){await page.goto(url);await expect(page.getByRole('button',{name:'核对安全计划'})).toBeEnabled();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await fill(page,'adjust');await expect(page.locator('#ms-result')).toBeVisible();
    }
    await page.route('**/motion-safety-model.js',r=>r.abort());await page.goto(url);
    await expect(page.getByRole('button',{name:'核对安全计划'})).toBeDisabled();
    await page.getByRole('button',{name:/运动图像/}).press('Enter');
    await expect(page.locator('#cv')).toBeVisible();
  }finally{await server.close();}
});
