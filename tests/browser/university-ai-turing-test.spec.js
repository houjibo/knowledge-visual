const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='ai/uni/turing-test.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const answers=[['limited','single'],['text','confound'],['rate','sample'],['debate','system'],['task','different']];
async function answer(page,values){
  for(const [i,key] of ['claim','reason'].entries())
    await page.locator('input[name="'+key+'"][value="'+values[i]+'"]').check();
  await page.getByRole('button',{name:'核对判断'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('正常完成五个案例并记录进度',async({page})=>{
  await page.goto(url);
  await expect(page.getByRole('heading',{name:'图灵测试与证据边界'})).toBeVisible();
  await expect(page.locator('#case-back')).toBeDisabled();
  await answer(page,['mind','voice']);
  await expect(page.locator('#case-feedback')).toContainText('需要订正');
  await expect(page.locator('#case-next')).toBeDisabled();
  for(let i=0;i<answers.length;i++){
    await answer(page,answers[i]);
    await expect(page.locator('#case-next')).toBeEnabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
    if(process.env.KV_CAPTURE_TURING==='1'&&i===2)
      await page.screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/turing-test-'+(test.info().project.name==='mobile'?320:1280)+'.png'),fullPage:true});
    await page.locator('#case-next').press('Enter');
    if(i<answers.length-1) await expect(page.locator('#case-title')).toBeFocused();
  }
  await expect(page.locator('#case-progress')).toContainText('已记录');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('kv-ai-uni-progress'))['turing-test'])).toBe(true);
  await expect(page.locator('#turing-form input').first()).toBeDisabled();
  await page.locator('#case-reset').click();
  await expect(page.locator('#case-number')).toHaveText('案例 1 / 5');
  await expect(page.locator('#case-next')).toBeDisabled();
  await page.reload();
  await expect(page.locator('#case-progress')).toContainText('已记录');
});
test('返回案例后修改判断须重新核对',async({page})=>{
  await page.goto(url);
  await answer(page,answers[0]);await page.locator('#case-next').click();
  await page.locator('#case-back').click();
  await expect(page.locator('input[value="limited"]')).toBeChecked();
  await page.locator('input[value="mind"]').check();
  await expect(page.locator('#case-next')).toBeDisabled();
  await page.locator('#case-check').press('Enter');
  await expect(page.locator('#field-claim')).toHaveAttribute('aria-invalid','true');
  await answer(page,answers[0]);await page.locator('#case-next').click();
  await expect(page.locator('#case-title')).toHaveText('声音暴露身份');
});
test('存储失败保留完成结果并可重试',async({page})=>{
  await page.addInitScript(()=>{
    const original=Storage.prototype.setItem;
    window.allowTuringSave=false;
    Storage.prototype.setItem=function(key,value){
      if(!window.allowTuringSave) throw new Error('storage unavailable');
      return original.call(this,key,value);
    };
  });
  await page.goto(url);
  for(const values of answers){await answer(page,values);await page.locator('#case-next').click();}
  await expect(page.locator('#case-progress')).toContainText('存储不可用');
  await page.evaluate(()=>{window.allowTuringSave=true;});
  await page.locator('#case-save').click();
  await expect(page.locator('#case-progress')).toContainText('已记录');
});
test('目录与文件直开及发布子路径',async({page})=>{
  test.skip(Boolean(base),'本地文件与发布包检查');
  const release=await startReleaseServer();
  try{
    await page.goto(pathToFileURL(path.resolve('ai/uni/index.html')).href);
    await page.getByRole('link',{name:/图灵测试与证据边界/}).click();
    await answer(page,answers[0]);await expect(page.locator('#case-next')).toBeEnabled();
    await page.goto(release.base+'ai/uni/index.html');
    await expect(page.getByRole('link',{name:/神经元前向计算器/})).toBeVisible();
    await page.getByRole('link',{name:/图灵测试与证据边界/}).click();
    await answer(page,answers[0]);await expect(page.locator('#case-next')).toBeEnabled();
  }finally{await release.close();}
});
test('脚本加载失败时禁止假完成',async({page})=>{
  test.skip(Boolean(base),'本地脚本故障注入');
  for(const script of ['turing-test-model.js','turing-test.js']){
    await page.route('**/'+script,route=>route.abort());
    await page.goto(url);
    await expect(page.locator('#case-check')).toBeDisabled();
    await expect(page.locator('#case-next')).toBeDisabled();
    await page.unroute('**/'+script);
  }
});
