const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='math/middle/quadratic-function.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function fill(page,min,minAt,max,maxAt,reason){
  for(const [id,value] of Object.entries({'qr-min':min,'qr-min-at':minAt,'qr-max':max,'qr-max-at':maxAt}))
    await page.locator('#'+id).fill(String(value));
  await page.locator('#qr-reason').selectOption(reason);
}
async function check(page){await page.getByRole('button',{name:'核对范围内最值'}).press('Enter');}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('比较范围内顶点和并列端点并订正',async({page},info)=>{
  await page.goto(url);await page.locator('#qr-range').selectOption('1');
  await fill(page,27,'3',36,6,'inside');await check(page);
  await expect(page.locator('#qr-min-at')).toHaveAttribute('aria-invalid','true');
  await page.locator('#qr-min-at').fill('9，3');await check(page);
  await expect(page.locator('#qr-result')).toContainText('最小值 27，对应 x=3 或 9');
  await expect(page.locator('#qr-result')).toContainText('最大值 36，对应 x=6');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_QUADRATIC_RANGE==='1') await page.locator('.quadratic-range').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/quadratic-range-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#qr-range').selectOption('2');
  await expect(page.locator('#qr-result')).toBeHidden();
  await fill(page,20,10,35,7,'outside');await check(page);
  await expect(page.locator('#qr-result')).toContainText('最大值 35，对应 x=7');
});
test('开口向上与顶点在端点时核对最值',async({page})=>{
  await page.goto(url);await page.locator('#qr-scene').selectOption('cost');
  await page.locator('#qr-range').selectOption('1');
  await fill(page,20,4,24,'2,6','inside');await check(page);
  await expect(page.locator('#qr-result')).toContainText('最大值 24，对应 x=2 或 6');
  await page.locator('#qr-range').selectOption('2');
  await fill(page,20,4,29,7,'endpoint');await check(page);
  await expect(page.locator('#qr-result')).toContainText('最小值 20，对应 x=4');
});
test('模型故障保留原页面并支持文件与发布路径',async({page})=>{
  if(base){await page.goto(url);await page.locator('#qr-range').selectOption('1');await fill(page,27,'3,9',36,6,'inside');await check(page);
    await expect(page.locator('#qr-result')).toBeVisible();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await page.locator('#qr-range').selectOption('1');await fill(page,27,'3,9',36,6,'inside');await check(page);
      await expect(page.locator('#qr-result')).toBeVisible();
    }
    await page.route('**/quadratic-range-model.js',r=>r.abort());await page.goto(url);
    await expect(page.locator('#qr-check')).toBeDisabled();
    await expect(page.locator('#qr-status')).toContainText('未加载');
    await page.getByRole('button',{name:/顶点式/}).press('Enter');
    await expect(page.getByText('顶点式参数')).toBeVisible();
  }finally{await server.close();}
});
