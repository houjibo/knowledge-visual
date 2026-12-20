const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/middle/03-water-hydrogen.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,location=url){
  await page.goto(location,{waitUntil:'domcontentloaded'});
  await page.locator('#water-composition summary').press('Enter');
}
async function complete(page){
  for(const [id,value] of Object.entries({'first-a':'12','first-b':'6','second-a':'8','second-b':'4'}))
    await page.locator('#water-'+id).fill(value);
  for(const [id,value] of Object.entries({identity:'tests',ratio:'two',conclusion:'elements',missing:'no',evaporation:'physical'}))
    await page.locator('#water-'+id).selectOption(value);
  await page.locator('#water-check').press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('记录两次读数并结合独立鉴别解释水的组成',async({page})=>{
  await open(page);
  await page.locator('#water-first-a').fill('10');await page.locator('#water-check').click();
  await expect(page.locator('#water-first-a')).toBeFocused();
  await expect(page.locator('#water-first-a')).toHaveAttribute('aria-invalid','true');
  await complete(page);
  await expect(page.locator('#water-composition-result')).toContainText('体积比不能直接当作元素质量比');
  if(test.info().project.name==='mobile')
    await expect(page.locator('#water-conclusion').locator('..').locator('..').locator('.water-selected')).toContainText('水由氢、氧两种元素组成');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_WATER_COMPOSITION==='1')
    await page.locator('#water-composition').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/water-composition-'+(test.info().project.name==='mobile'?320:1280)+'.png')});
  await page.locator('#water-missing').selectOption('yes');
  await expect(page.locator('#water-composition-result')).toBeHidden();
  await page.locator('#water-check').click();
  await expect(page.locator('#water-missing')).toHaveAttribute('aria-invalid','true');
  await page.getByRole('button',{name:'清空记录'}).click();
  await expect(page.locator('#water-first-a')).toHaveValue('');
});
test('体积不能代替鉴别，蒸发不生成新物质',async({page})=>{
  await open(page);await complete(page);
  await page.locator('#water-identity').selectOption('volume');
  await page.locator('#water-evaporation').selectOption('chemical');
  await page.locator('#water-check').click();
  await expect(page.locator('#water-identity')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#water-evaporation')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#water-composition-result')).toBeHidden();
});
test('文件直开与发布子路径保留探究记录',async({page})=>{
  test.skip(Boolean(base),'本地发布路径检查');
  const release=await startReleaseServer();
  try{
    await open(page,pathToFileURL(path.resolve(topic)).href);await complete(page);
    await expect(page.locator('#water-composition-result')).toBeVisible();
    await open(page,release.base+topic);await complete(page);
    await expect(page.locator('#water-composition-result')).toBeVisible();
  }finally{await release.close();}
});
test('模型加载失败时原有实验和练习仍可访问',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/water-composition-model.js',route=>route.abort());
  await open(page);
  await expect(page.locator('#water-check')).toBeDisabled();
  await expect(page.locator('#water-composition-feedback')).toContainText('暂不可用');
  await page.locator('[data-tab="quiz"]').click();await expect(page.locator('#quiz')).toBeVisible();
});
