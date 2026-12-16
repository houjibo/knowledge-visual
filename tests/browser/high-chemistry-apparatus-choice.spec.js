const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/high/12-experiment.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('tab',{name:/实验设计/}).press('Enter');
  await expect(page.getByRole('heading',{name:'制取装置选择'})).toBeVisible();
}
async function answer(page,generator,collector,reason){
  for(const [key,value] of Object.entries({generator,collector,reason}))
    await page.locator('input[name="'+key+'"][value="'+value+'"]').check();
  await page.getByRole('button',{name:'核对装置方案'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('根据反应条件与气体性质选择装置并解释',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await open(page);
  await answer(page,'heated','water','heat');
  await expect(page.locator('input[name=generator]').first()).toBeFocused();
  await expect(page.locator('#ac-diagram svg')).toHaveCount(0);
  await answer(page,'unheated','up','carbon');
  await expect(page.locator('#ac-status')).toContainText('方案正确');
  await expect(page.getByRole('img',{name:/向上排空气收集装置/})).toBeVisible();
  await expect(page.locator('#ac-count')).toContainText('1 / 3');
  if(process.env.KV_CAPTURE_APPARATUS==='1') await page.locator('#apparatus-choice').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/chem-apparatus-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('input[name=collector][value=water]').check();
  await expect(page.locator('#ac-count')).toContainText('0 / 3');
  await expect(page.locator('#ac-diagram svg')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  expect(errors).toEqual([]);
});
test('区分同为氧气的溶液与加热固体并保留任务状态',async({page},info)=>{
  await open(page);
  await page.locator('#ac-task').selectOption('peroxide');
  await answer(page,'unheated','water','oxygen');
  await expect(page.locator('#ac-status')).toContainText('初始装置内仍有空气');
  await page.locator('#ac-task').selectOption('permanganate');
  await answer(page,'unheated','water','solid');
  await expect(page.locator('#ac-status')).toContainText('检查反应条件');
  await answer(page,'heated','water','solid');
  await expect(page.getByRole('img',{name:/排水收集装置/})).toBeVisible();
  if(process.env.KV_CAPTURE_APPARATUS==='1') await page.locator('#apparatus-choice').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/chem-apparatus-water-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await expect(page.locator('#ac-count')).toContainText('2 / 3');
  await page.locator('#ac-task').selectOption('peroxide');
  await expect(page.locator('input[name=reason][value=oxygen]')).toBeChecked();
  await page.locator('#ac-task').selectOption('carbon');
  await answer(page,'unheated','up','carbon');
  await expect(page.locator('#ac-count')).toContainText('3 / 3');
  await page.getByRole('tab',{name:/安全环保/}).press('Enter');
  await expect(page.getByRole('heading',{name:/实验安全与环保判断/})).toBeVisible();
});
test('文件与发布路径可用且模型失败保留其他练习',async({page})=>{
  if(base){await open(page);await answer(page,'unheated','up','carbon');
    await expect(page.locator('#ac-status')).toContainText('方案正确');return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await answer(page,'unheated','up','carbon');
      await expect(page.locator('#ac-status')).toContainText('方案正确');
    }
    await page.route('**/apparatus-choice-model.js',r=>r.abort());
    await page.goto(url);await page.getByRole('tab',{name:/实验设计/}).click();
    await expect(page.locator('#apparatus-choice')).toContainText('模型未加载');
    await expect(page.getByRole('heading',{name:'性质预测与检验'})).toBeVisible();
    await page.getByRole('button',{name:'制备O₂'}).click();
    await expect(page.locator('#designPanel')).toContainText('KClO₃');
  }finally{await server.close();}
});

test('键盘选择装置并撤销修改后的完成状态',async({page})=>{
  await open(page);
  const first=page.locator('input[name=generator]').first();
  await first.focus();await page.keyboard.press('Space');
  await expect(first).toBeChecked();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[name=generator][value=heated]')).toBeChecked();
  await answer(page,'unheated','up','carbon');
  await expect(page.locator('#ac-count')).toContainText('1 / 3');
  await page.locator('input[name=reason][value=heat]').focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#ac-count')).toContainText('0 / 3');
});
