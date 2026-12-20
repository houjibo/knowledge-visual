const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='computer/high/measurement-collection.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){await page.goto(entry,{waitUntil:'domcontentloaded'});}
async function analyze(page){
  await page.locator('#load-example').click();
  await page.locator('#scope').fill('同一量杯的三次读数');
  await page.locator('#method').fill('读数以升记录，缺失留空，重复编号核对。');
  await page.locator('#analyze').press('Enter');
}
async function report(page){
  await page.locator('#conclusion').selectOption('bounded');
  await page.locator('#observation').fill('两条有效读数的均值为 0.75 L。');
  await page.locator('#revision').fill('下次当场记录并检查编号，减少缺失和重复。');
  await page.locator('#make-report').press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('整理单位、缺失、重复并形成可复算报告',async({page},info)=>{
  await open(page);await analyze(page);
  await expect(page.locator('#summary')).toContainText('均值 0.75 L');
  await expect(page.locator('#clean-rows tr')).toHaveCount(4);
  await expect(page.locator('#chart .bar-row')).toHaveCount(2);
  await report(page);await expect(page.locator('#report')).toContainText('下一轮改进');
  await expect(page.locator('#report')).toContainText('练习数据');
  await expect(page.locator('#report')).toContainText('原始记录');
  const download=page.waitForEvent('download');await page.locator('#download-report').click();
  expect((await download).suggestedFilename()).toBe('measurement-report.txt');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_MEASUREMENT==='1')await page.screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/measurement-collection-'+(info.project.name==='mobile'?320:1280)+'.png'),fullPage:true
  });
  await page.locator('.reading-row').first().locator('[data-key=value]').fill('2');
  await expect(page.locator('#analysis')).toBeHidden();
});
test('冲突编号和错误结论要求订正，清空后可重做',async({page})=>{
  await open(page);await analyze(page);
  await page.locator('.reading-row').last().locator('[data-key=value]').fill('2000');
  await page.locator('#analyze').click();await expect(page.locator('#feedback')).toContainText('冲突');
  await page.locator('.reading-row').last().locator('[data-key=value]').fill('1000');
  await page.locator('#analyze').click();await page.locator('#conclusion').selectOption('missing');
  await page.locator('#make-report').click();await expect(page.locator('#report')).toBeHidden();
  await page.getByRole('button',{name:'清空本页记录'}).click();
  await expect(page.locator('.reading-row')).toHaveCount(2);
  await expect(page.locator('.reading-row').first().locator('[data-key=id]')).toHaveValue('1');
});
test('文件和发布子路径可处理本地记录',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await analyze(page);await report(page);await expect(page.locator('#report')).toBeVisible();
    }
  }finally{await server.close();}
});
test('模型缺失时不生成报告',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/measurement-collection-model.js',r=>r.abort());
  await open(page);await expect(page.locator('#analyze')).toBeDisabled();
  await expect(page.locator('#feedback')).toContainText('暂不可用');
});
test('保存失败可重试且只保存完成标记',async({page})=>{
  test.skip(Boolean(base),'本地存储故障注入');
  await page.addInitScript(()=>{
    const original=Storage.prototype.setItem;
    window.allowMeasurementSave=false;
    Storage.prototype.setItem=function(...args){
      if(!window.allowMeasurementSave)throw new Error('blocked');
      return original.apply(this,args);
    };
  });
  await open(page);await analyze(page);await report(page);
  await expect(page.locator('#progress-status')).toContainText('未能保存');
  await page.evaluate(()=>{window.allowMeasurementSave=true;});
  await page.locator('#retry-save').click();
  await expect(page.locator('#progress-status')).toContainText('已保存');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('kv-computer-high-progress')))).toEqual({'measurement-collection':true});
  await page.goto('/computer/high/index.html');
  await expect(page.locator('[data-topic-slug="measurement-collection"] [data-completion]')).toContainText('已完成');
});
