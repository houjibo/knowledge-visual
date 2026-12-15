const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='physics/uni/02-rigid-body.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('button',{name:'滚动运动学'}).click();
  await expect(page.getByRole('heading',{name:'滚动动能与角动量'})).toBeVisible();
}
async function answer(page,total,center,contact,direction){
  for(const [id,value] of Object.entries({total,center,contact})) await page.locator('#re-'+id).fill(String(value));
  await page.locator('#re-direction').selectOption(direction);
  await page.getByRole('button',{name:'核对动能与角动量'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('无滑动时核对动能和两个参考点的角动量',async({page},info)=>{
  await open(page);
  await answer(page,4,1,1,'zero');
  await expect(page.locator('#re-total')).toBeFocused();
  await expect(page.locator('#re-contact')).toHaveAttribute('aria-invalid','true');
  await answer(page,6,1,3,'zero');
  await expect(page.locator('#re-breakdown')).toContainText('平动动能 4 J，转动动能 2 J');
  await expect(page.locator('#re-momenta')).toContainText('关于接触点合计 3');
  await expect(page.locator('#re-bar')).toHaveAttribute('aria-label','平动动能 4 焦耳，转动动能 2 焦耳');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_ROLLING_ENERGY==='1') await page.locator('#re-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/rolling-energy-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
});
test('独立速度与静止边界更新参考点和滑动方向',async({page})=>{
  await open(page);
  await answer(page,6,1,3,'zero');
  await page.locator('#re-shape').selectOption('hoop');
  await page.locator('#re-mode').selectOption('independent');
  await expect(page.locator('#re-result')).toBeHidden();
  await expect(page.locator('#re-speed')).toBeEnabled();
  await page.locator('#re-speed').selectOption('1');
  await answer(page,5,2,3,'left');
  await expect(page.locator('#re-slip')).toContainText('向左滑动');
  await page.locator('#re-omega').selectOption('0');
  await page.locator('#re-speed').selectOption('0');
  await answer(page,0,0,0,'zero');
  await expect(page.locator('#re-breakdown')).toContainText('总动能 0 J');
  await page.getByText('查看公式与参考点').click();
  await expect(page.getByText(/关于此刻接触点的角动量为 MRV/)).toBeVisible();
});
test('模型故障保留既有滚动任务和发布入口',async({page})=>{
  if(base){await open(page);await answer(page,6,1,3,'zero');await expect(page.locator('#re-result')).toBeVisible();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await answer(page,6,1,3,'zero');await expect(page.locator('#re-result')).toBeVisible();
    }
    await page.route('**/rolling-energy-model.js',r=>r.abort());
    await page.goto(url);await page.getByRole('button',{name:'滚动运动学'}).click();
    await expect(page.locator('#re-check')).toBeDisabled();
    await expect(page.locator('#rd-lab')).toBeVisible();
  }finally{await server.close();}
});
