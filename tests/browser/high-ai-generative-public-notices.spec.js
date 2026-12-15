const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const topic='ai/high/generative-public-notices.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const key='kv-ai-high-progress';
async function views(page) {
  await page.getByRole('button',{name:'查看无来源输入'}).press('Enter');
  await page.getByRole('button',{name:'查看附来源输入'}).press('Enter');
}
async function answers(page) {
  for(const [name,value] of Object.entries({capability:'generates-text',evidence:'unsupported-details',notice:'grounded-review',impact:'missed-stop'}))
    await page.locator('[name="'+name+'"][value="'+value+'"]').check();
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
});
test('比较生成样例、核对来源与影响并保存',async({page},info)=>{
  const submit=page.getByRole('button',{name:'核对判断'});
  await submit.press('Enter');
  await expect(page.locator('#notice-feedback')).toContainText('先查看两种输入');
  await page.getByRole('button',{name:'查看无来源输入'}).press('Enter');
  await expect(page.locator('#notice-draft')).toContainText('西门站');
  await page.getByRole('button',{name:'查看附来源输入'}).press('Enter');
  await expect(page.locator('#notice-draft')).toContainText('绕行路线尚未公告');
  await expect(page.locator('#view-count')).toContainText('2/2');
  await answers(page);
  await page.locator('[name="evidence"][value="all-supported"]').check();
  await submit.press('Enter');
  await expect(page.locator('[data-question="evidence"]')).toHaveAttribute('aria-invalid','true');
  await page.locator('[name="evidence"][value="unsupported-details"]').check();
  await expect(page.locator('#notice-feedback')).toBeEmpty();
  await submit.press('Enter');
  await expect(page.locator('#notice-feedback')).toContainText('判断正确');
  await expect(page.locator('#notice-progress')).toContainText('已保存');
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k))[ 'generative-public-notices' ],key)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_GENERATIVE_NOTICES==='1'){
    const width=info.project.name==='mobile'?320:1280;
    await page.locator('main').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/generative-notices-'+width+'.png')});
  }
  await page.getByRole('button',{name:'重做本页练习'}).press('Enter');
  await expect(page.locator('#view-count')).toContainText('0/2');
  await expect(page.locator('#notice-feedback')).toBeEmpty();
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k))['generative-public-notices'],key)).toBe(true);
});
test('高中目录可发现新主题并显示进度',async({page})=>{
  await page.evaluate(k=>localStorage.setItem(k,JSON.stringify({'generative-public-notices':true})),key);
  const index=base?new URL('ai/high/index.html',base.replace(/\/?$/,'/')).href:'/ai/high/index.html';
  await page.goto(index);
  const card=page.getByRole('link',{name:/生成式 AI 与公共通知/});
  await expect(card).toContainText('已完成');
  await card.press('Enter');
  await expect(page.getByRole('heading',{name:'生成式 AI 与公共通知'})).toBeVisible();
});
test('拒绝写入时保留判断并可重试保存',async({page})=>{
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    window.allowNoticeSave=false;
    Storage.prototype.setItem=function(k,v){if(!window.allowNoticeSave) throw new Error('blocked'); return original.call(this,k,v);};
  });
  await views(page); await answers(page);
  await page.getByRole('button',{name:'核对判断'}).press('Enter');
  await expect(page.locator('#notice-progress')).toContainText('暂未保存');
  await page.evaluate(()=>{window.allowNoticeSave=true;});
  await page.getByRole('button',{name:'重试保存进度'}).press('Enter');
  await expect(page.locator('#notice-progress')).toContainText('已保存');
});
test('脚本故障时保持安全禁用，直接打开仍可练习',async({page},info)=>{
  await page.route('**/generative-public-notices-model.js',r=>r.abort());
  await page.reload();
  await expect(page.getByRole('button',{name:'核对判断'})).toBeDisabled();
  await expect(page.locator('#notice-load')).toBeVisible();
  if(base) return;
  await page.unroute('**/generative-public-notices-model.js');
  await page.goto(pathToFileURL(path.join(process.cwd(),topic)).href);
  await views(page);
  await expect(page.locator('#notice-draft')).toContainText('东门站');
});
