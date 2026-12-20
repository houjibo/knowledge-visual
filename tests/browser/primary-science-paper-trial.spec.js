const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='science/materials.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const record={'first-length':'6','first-width':'4','first-height':'2','first-fit':'no',
  observation:'盒底太短',change:'增加盒底长度','revised-length':'8','revised-width':'4.5',
  'revised-height':'2','revised-fit':'yes',reflection:'积木能平放，接缝仍需检查'};
async function open(page,entry=url){
  await page.goto(entry,{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'设计纸盒'}).press('Enter');
  await page.locator('#paper-trial summary').press('Enter');
}
async function fill(page){
  for(const [key,value] of Object.entries(record)){
    const field=page.locator('#paper-trial-form [name="'+key+'"]');
    if(key.endsWith('-fit'))await field.selectOption(value);else await field.fill(value);
  }
}
async function check(page){await page.locator('#paper-trial-submit').press('Enter');}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('记录试装、改进与复测，比较实际尺寸余量',async({page},info)=>{
  await open(page);await fill(page);await check(page);
  await expect(page.locator('#paper-trial-result')).toContainText('第一次余量为底长-1.0 cm');
  await expect(page.locator('#paper-trial-result')).toContainText('改进后为底长1.0 cm');
  await expect(page.locator('#paper-trial-result')).toContainText('增加盒底长度');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_PAPER_TRIAL==='1')await page.locator('#paper-trial').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/paper-trial-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('[name="reflection"]').fill('接缝仍不稳');
  await expect(page.locator('#paper-trial-result')).toBeHidden();await check(page);
  await expect(page.locator('#paper-trial-result')).toBeVisible();
});
test('缺失实测与更换积木撤销旧记录',async({page})=>{
  await open(page);await check(page);
  await expect(page.locator('[name="first-length"]')).toBeFocused();
  await fill(page);await check(page);
  await page.locator('#boxBlock').selectOption('long');
  await expect(page.locator('[name="first-length"]')).toHaveValue('');
  await expect(page.locator('#paper-trial-result')).toBeHidden();
  await fill(page);await page.locator('[name="first-length"]').fill('-2');await check(page);
  await expect(page.locator('[name="first-length"]')).toHaveAttribute('aria-invalid','true');
});
test('文件直开和发布子路径可整理记录',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await fill(page);await check(page);
      await expect(page.locator('#paper-trial-result')).toBeVisible();
    }
  }finally{await server.close();}
});
test('脚本缺失不假报完成，原纸盒草图可用',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/paper-box-trial-model.js',r=>r.abort());
  await open(page);await expect(page.locator('#paper-trial-submit')).toBeDisabled();
  await page.getByRole('button',{name:'存为方案甲'}).press('Enter');
  await expect(page.locator('#boxSavedA')).toContainText('原纸');
});
