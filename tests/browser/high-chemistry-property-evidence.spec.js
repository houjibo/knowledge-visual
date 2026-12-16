const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/high/12-experiment.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('tab',{name:/实验设计/}).press('Enter');
  await expect(page.getByRole('heading',{name:'性质预测与检验'})).toBeVisible();
}
async function plan(page,prediction,method){
  await page.locator('input[name=prediction][value="'+prediction+'"]').check();
  await page.locator('input[name=plan][value="'+method+'"]').check();
  await page.getByRole('button',{name:'核对预测与方案'}).press('Enter');
}
async function conclude(page,value){
  await page.locator('input[name=conclusion][value="'+value+'"]').check();
  await page.getByRole('button',{name:'核对证据结论'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('预测两种碳酸盐并利用原样证据区分',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await open(page);
  await expect(page.locator('#pe-results')).toBeHidden();
  await plan(page,'bothgas','gas');
  await expect(page.locator('input[name=plan]').first()).toBeFocused();
  await expect(page.locator('#pe-results')).toBeHidden();
  await plan(page,'bothgas','both');
  await expect(page.locator('#pe-results')).toBeVisible();
  await expect(page.locator('#pe-results table')).toContainText('约 11.6');
  await conclude(page,'gas');
  await expect(page.locator('#pe-conclusion-status')).toContainText('订正');
  await conclude(page,'xy');
  await expect(page.locator('#pe-count')).toContainText('1 / 3');
  if(process.env.KV_CAPTURE_PROPERTY==='1') await page.locator('#property-evidence').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/chem-property-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('input[name=prediction][value=neutral]').check();
  await expect(page.locator('#pe-results')).toBeHidden();
  await expect(page.locator('#pe-count')).toContainText('0 / 3');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  expect(errors).toEqual([]);
});
test('保留各任务状态并识别未知浓度的证据限制',async({page})=>{
  await open(page);
  await plan(page,'bothgas','both');await conclude(page,'xy');
  await page.locator('#pe-task').selectOption('chloride');
  await plan(page,'different','both');await conclude(page,'pq');
  await page.locator('#pe-task').selectOption('dilution');
  await plan(page,'bothgas','both');
  await expect(page.locator('#pe-results')).toBeHidden();
  await plan(page,'bothgas','calibrate');await conclude(page,'bicarb');
  await expect(page.locator('#pe-count')).toContainText('2 / 3');
  await conclude(page,'limited');
  await expect(page.locator('#pe-count')).toContainText('3 / 3');
  await page.locator('#pe-task').selectOption('carbonate');
  await expect(page.locator('#pe-results')).toBeVisible();
  await expect(page.locator('input[name=conclusion][value=xy]')).toBeChecked();
  await page.getByRole('tab',{name:/安全环保/}).press('Enter');
  await expect(page.getByRole('heading',{name:/实验安全与环保判断/})).toBeVisible();
});
test('支持文件和发布路径并在模型失败时保留原实验',async({page})=>{
  if(base){await open(page);await plan(page,'bothgas','both');await conclude(page,'xy');
    await expect(page.locator('#pe-count')).toContainText('1 / 3');return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await plan(page,'bothgas','both');await conclude(page,'xy');
      await expect(page.locator('#pe-count')).toContainText('1 / 3');
    }
    await page.route('**/property-evidence-model.js',r=>r.abort());
    await page.goto(url);await page.getByRole('tab',{name:/实验设计/}).click();
    await expect(page.locator('#property-evidence')).toContainText('模型未加载');
    await page.getByRole('button',{name:'制备O₂'}).click();
    await expect(page.locator('#designPanel')).toContainText('KClO₃');
  }finally{await server.close();}
});
