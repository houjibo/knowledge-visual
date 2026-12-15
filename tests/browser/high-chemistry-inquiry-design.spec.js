const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/high/12-experiment.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('tab',{name:/实验设计/}).press('Enter');
  await expect(page.getByRole('heading',{name:'变量控制与物质分离'})).toBeVisible();
}
async function answer(page,values){
  for(const [id,value] of Object.entries(values)) await page.locator('#ci-'+id).selectOption(value);
  await page.getByRole('button',{name:'核对探究方案'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('变量控制比较同条件记录并订正',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await open(page);
  await expect(page.getByRole('table')).toBeVisible();
  await answer(page,{pair:'AC',control:'size',evidence:'shorter'});
  await expect(page.locator('#ci-pair')).toBeFocused();
  await expect(page.locator('#ci-pair')).toHaveAttribute('aria-invalid','true');
  await page.locator('#ci-pair').selectOption('AB');
  await page.getByRole('button',{name:'核对探究方案'}).click();
  await expect(page.getByRole('status').filter({hasText:'方案正确'})).toContainText('60 s 和 35 s');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_CHEM_INQUIRY==='1') await page.locator('#chem-inquiry').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/chem-inquiry-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#ci-task').selectOption('size');
  await expect(page.locator('#ci-status')).toBeEmpty();
  await answer(page,{pair:'AD',control:'mass',evidence:'shorter'});
  await expect(page.locator('#ci-status')).toContainText('不能由此判断最终产气总量');
  expect(errors).toEqual([]);
});
test('按回收目标选择过滤结晶或蒸馏',async({page})=>{
  await open(page);
  await page.locator('#ci-task').selectOption('salt');
  await answer(page,{first:'filter',second:'filter',reason:'size'});
  await expect(page.locator('#ci-second')).toBeFocused();
  await answer(page,{first:'filter',second:'evaporate',reason:'solubility'});
  await expect(page.locator('#ci-status')).toContainText('普通过滤不能截留溶解的盐');
  await page.locator('#ci-task').selectOption('water');
  await answer(page,{method:'distill',reason:'volatile'});
  await expect(page.locator('#ci-status')).toContainText('收集冷凝水');
  await page.getByRole('tab',{name:/安全环保/}).press('Enter');
  await expect(page.getByRole('heading',{name:/实验安全与环保判断/})).toBeVisible();
});
test('模型加载失败保留实验页并支持文件与发布路径',async({page})=>{
  if(base){await open(page);await page.locator('#ci-task').selectOption('water');
    await answer(page,{method:'distill',reason:'volatile'});
    await expect(page.locator('#ci-status')).toContainText('方案正确');return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await page.locator('#ci-task').selectOption('water');
      await answer(page,{method:'distill',reason:'volatile'});
      await expect(page.locator('#ci-status')).toContainText('方案正确');
    }
    await page.route('**/inquiry-design-model.js',r=>r.abort());
    await page.goto(url);await page.getByRole('tab',{name:/实验设计/}).click();
    await expect(page.locator('#chem-inquiry')).toContainText('模型未加载');
    await page.getByRole('button',{name:'制备O₂'}).click();
    await expect(page.locator('#designPanel')).toContainText('KClO₃');
  }finally{await server.close();}
});
