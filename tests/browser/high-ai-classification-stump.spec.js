const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='ai/high/classifier-lab.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
async function train(page){
  await page.getByRole('button',{name:'用磁响应训练'}).press('Enter');
  await page.getByRole('button',{name:'用亮度训练'}).click();
}
test('训练两个分类模型后用验证集选择并锁定测试',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await expect(page.locator('#stump-test')).toBeEmpty();
  await expect(page.locator('#stump-final')).toBeDisabled();
  await train(page);
  await expect(page.locator('#stump-results')).toContainText('训练 8/8，验证 3/4');
  await expect(page.locator('#stump-results')).toContainText('训练 5/8，验证 2/4');
  await page.locator('#stump-choice').selectOption('brightness');
  await page.locator('#stump-final').click();
  await expect(page.locator('#stump-feedback')).toContainText('验证准确率最高');
  await expect(page.locator('#stump-test')).toBeEmpty();
  await page.locator('#stump-choice').selectOption('magnetic');
  await page.locator('#stump-final').press('Enter');
  await expect(page.locator('#stump-feedback')).toContainText('最终测试 3/4');
  await expect(page.locator('#stump-test table tbody tr')).toHaveCount(4);
  await expect(page.locator('#stump-choice')).toBeDisabled();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_STUMP==='1')await page.locator('.stump-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/ai-stump-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#stump-reset').click();
  await expect(page.locator('#stump-test')).toBeEmpty();
  await expect(page.locator('#stump-feedback')).toContainText('不构成新的独立评估');
  await expect(page.locator('#stump-final')).toBeDisabled();
  expect(errors).toEqual([]);
});
test('文件和发布子路径可训练分类模型',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await train(page);
      await expect(page.locator('#stump-results')).toContainText('验证 3/4');
    }
  }finally{await server.close();}
});
test('模型缺失时原分类实验仍可使用',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/classification-stump-model.js',route=>route.abort());
  await page.goto(url);
  await expect(page.locator('#stump-feedback')).toContainText('暂不可用');
  await page.getByRole('button',{name:'重新评估样本'}).click();
  await expect(page.locator('#accuracy-output')).not.toHaveText('—');
});
