const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='ai/primary/data-collection.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const records=[['red','long','pencil'],['blue','long','pencil'],['white','square','eraser'],['yellow','long','ruler']];
async function add(page,values){
  for(const [i,k] of ['color','shape','label'].entries()) await page.locator('#record-'+k).selectOption(values[i]);
  await page.locator('#record-add').press('Enter');
}
async function review(page,n,value='confirmed'){
  await page.getByLabel('复查记录 '+n,{exact:true}).selectOption(value);
}
async function quiz(page,correct=true){
  const values=correct?['blue','hold','again']:['pencil','guess','keep'];
  for(const [i,k] of ['feature','uncertain','review'].entries())
    await page.locator('#question-'+k+' input[value="'+values[i]+'"]').check();
  await page.locator('#check-submit').press('Enter');
}
async function ready(page){
  for(const [i,r] of records.entries()){await add(page,r);await review(page,i+1);}
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('采集复查与订正后完成并保存',async({page})=>{
  await page.goto(url);
  await expect(page.locator('#check-submit')).toBeDisabled();
  await ready(page);
  await expect(page.locator('#dataset-summary')).toContainText('已确认 4 条');
  await quiz(page,false);await expect(page.locator('#finish')).toBeDisabled();
  await quiz(page);await expect(page.locator('#finish')).toBeEnabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_COLLECTION==='1')
    await page.screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/collection-'+(test.info().project.name==='mobile'?320:1280)+'.png'),fullPage:true});
  await page.locator('#finish').press('Enter');
  await expect(page.locator('#collection-progress')).toContainText('已记录');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('kv-ai-primary-progress'))['data-collection'])).toBe(true);
  await page.reload();
  await expect(page.locator('#collection-progress')).toContainText('已记录');
  await expect(page.locator('#record-list li')).toHaveCount(0);
});
test('修改删除恢复会撤销核对，未知标签不能确认',async({page})=>{
  await page.goto(url);await ready(page);await quiz(page);
  await page.getByRole('button',{name:'修改记录 1',exact:true}).click();
  await expect(page.locator('#finish')).toBeDisabled();
  await page.locator('#record-label').selectOption('unknown');
  await page.locator('#record-add').click();
  await expect(page.getByLabel('复查记录 1',{exact:true}).locator('option[value="confirmed"]')).toBeDisabled();
  await review(page,1,'excluded');
  await expect(page.locator('#check-submit')).toBeDisabled();
  await page.getByRole('button',{name:'删除记录 1',exact:true}).click();
  await page.locator('#record-undo').click();
  await expect(page.getByLabel('复查记录 1',{exact:true})).toHaveValue('pending');
  await review(page,1,'excluded');
  await page.getByRole('button',{name:'修改记录 1',exact:true}).click();
  await page.locator('#record-label').selectOption('pencil');await page.locator('#record-add').click();await review(page,1);
  await quiz(page);await expect(page.locator('#finish')).toBeEnabled();
});
test('取消修改可继续复查，存储失败可重试',async({page})=>{
  await page.addInitScript(()=>{
    const original=Storage.prototype.setItem;window.allowSave=false;
    Storage.prototype.setItem=function(k,v){if(!window.allowSave)throw Error('unavailable');return original.call(this,k,v);};
  });
  await page.goto(url);await ready(page);
  await page.getByRole('button',{name:'修改记录 2',exact:true}).click();
  await page.locator('#record-cancel').click();await quiz(page);
  await page.locator('#finish').click();
  await expect(page.locator('#collection-progress')).toContainText('存储不可用');
  await page.evaluate(()=>{window.allowSave=true;});
  await page.locator('#save-retry').click();await expect(page.locator('#collection-progress')).toContainText('已记录');
});
test('目录文件直开和发布子路径',async({page})=>{
  test.skip(Boolean(base),'本地发布路径检查');
  const release=await startReleaseServer();
  try{
    await page.goto(pathToFileURL(path.resolve('ai/primary/index.html')).href);
    await page.getByRole('link',{name:/文具数据采集与标注/}).click();
    await add(page,records[0]);await expect(page.locator('#record-list li')).toHaveCount(1);
    await page.goto(release.base+'ai/primary/index.html');
    await expect(page.getByRole('link',{name:/特征线索分类实验室/})).toBeVisible();
    await page.getByRole('link',{name:/文具数据采集与标注/}).click();
    await add(page,records[0]);await expect(page.locator('#record-list li')).toHaveCount(1);
  }finally{await release.close();}
});
test('脚本失败时不能假完成',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  for(const script of ['collection-model.js','data-collection.js']){
    await page.route('**/'+script,r=>r.abort());await page.goto(url);
    await expect(page.locator('#record-add')).toBeDisabled();
    await expect(page.locator('#finish')).toBeDisabled();await page.unroute('**/'+script);
  }
});
