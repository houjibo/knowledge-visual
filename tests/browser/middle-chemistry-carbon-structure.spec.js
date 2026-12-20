const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/middle/05-formula.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const answers={composition:'insufficient',method:'diffraction',graphite:'layers',diamond:'network',
  hardness:'diamond',conductivity:'graphite',use:'electrode'};
async function answer(page){
  for(const [key,value] of Object.entries(answers))await page.locator('[data-question="'+key+'"]').selectOption(value);
  await page.locator('#carbon-check').click();
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('比较碳的结构、性质和应用证据',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('.carbon-pair svg')).toHaveCount(2);
  await answer(page);
  await expect(page.locator('#carbon-feedback')).toContainText('判断正确');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_CARBON==='1')await page.locator('.carbon-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/carbon-structure-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('[data-question="use"]').selectOption('color');
  await page.locator('#carbon-check').click();
  await expect(page.locator('[data-question="use"]')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#carbon-feedback')).toContainText('订正');
  await page.locator('[data-question="use"]').selectOption('electrode');
  await page.locator('#carbon-check').press('Enter');
  await expect(page.locator('#carbon-feedback')).toContainText('判断正确');
  expect(errors).toEqual([]);
});
test('文件与发布子路径可核对碳结构',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await answer(page);
      await expect(page.locator('#carbon-feedback')).toContainText('判断正确');
    }
  }finally{await server.close();}
});
test('模型缺失时不影响原化学练习',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/carbon-structure-model.js',r=>r.abort());
  await page.goto(url);
  await expect(page.locator('#carbon-check')).toBeDisabled();
  await expect(page.locator('#carbon-feedback')).toContainText('暂不可用');
  await expect(page.locator('body')).toContainText('化学式');
});
