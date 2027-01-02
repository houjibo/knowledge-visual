const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const topic='ai/high/generative-public-notices.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const key='kv-ai-high-progress';
const answers={capability:'generates-text',evidence:'unsupported-details',notice:'grounded-review',impact:'missed-stop'};
async function views(page) {
  await page.getByRole('button',{name:'无来源样例'}).press('Enter');
  await page.getByRole('button',{name:'附来源样例'}).press('Enter');
}
async function answerCurrent(page,name,value) {
  await page.locator('[name="'+name+'"][value="'+value+'"]').check();
  await page.getByRole('button',{name:'提交当前判断'}).press('Enter');
}
async function completeQuestions(page) {
  const entries=Object.entries(answers);
  for(let index=0;index<entries.length;index++) {
    const [name,value]=entries[index];
    await answerCurrent(page,name,value);
    if(index<entries.length-1) await expect(page.locator('#question-progress')).toContainText('第 '+(index+2)+'/4 题');
  }
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
});
test('默认只呈现当前题，说明可用键盘按需展开',async({page})=>{
  await expect(page.locator('#question-progress')).toContainText('先查看两份样例');
  await expect(page.getByRole('button',{name:'提交当前判断'})).toBeDisabled();
  await expect(page.locator('#notice-form fieldset:not([hidden])')).toHaveCount(1);
  const details=page.locator('.notice-guide');
  await expect(details).toHaveCount(2);
  await expect(details.nth(0)).not.toHaveAttribute('open','');
  await details.nth(0).locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(details.nth(0)).toHaveAttribute('open','');
  await page.keyboard.press('Space');
  await expect(details.nth(0)).not.toHaveAttribute('open','');
  await page.setViewportSize({width:320,height:760});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
test('比较生成样例、逐题核对来源与影响并保存',async({page},info)=>{
  const submit=page.getByRole('button',{name:'提交当前判断'});
  await page.getByRole('button',{name:'无来源样例'}).press('Enter');
  await expect(page.locator('#notice-draft')).toContainText('西门站');
  await page.getByRole('button',{name:'附来源样例'}).press('Enter');
  await expect(page.locator('#notice-draft')).toContainText('绕行路线尚未公告');
  await expect(page.locator('#view-count')).toContainText('2/2');
  await expect(submit).toBeEnabled();
  if(process.env.KV_CAPTURE_GENERATIVE_NOTICES==='1'){
    const width=info.project.name==='mobile'?320:1280;
    await page.locator('main').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/generative-notices-round115-'+width+'.png')});
  }
  await answerCurrent(page,'capability','truth-guarantee');
  await expect(page.locator('[data-question="capability"]')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#question-progress')).toContainText('第 1/4 题');
  await answerCurrent(page,'capability',answers.capability);
  await answerCurrent(page,'evidence','all-supported');
  await expect(page.locator('[data-question="evidence"]')).toHaveAttribute('aria-invalid','true');
  await answerCurrent(page,'evidence',answers.evidence);
  await answerCurrent(page,'notice',answers.notice);
  await answerCurrent(page,'impact',answers.impact);
  await expect(page.locator('#question-progress')).toContainText('审核完成 4/4');
  await expect(page.locator('#notice-progress')).toContainText('已保存');
  expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k))['generative-public-notices'],key)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  await page.getByRole('button',{name:'重新开始'}).press('Enter');
  await expect(page.locator('#view-count')).toContainText('0/2');
  await expect(page.locator('#question-progress')).toContainText('先查看两份样例');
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
  await views(page); await completeQuestions(page);
  await expect(page.locator('#notice-progress')).toContainText('暂未保存');
  await page.evaluate(()=>{window.allowNoticeSave=true;});
  await page.getByRole('button',{name:'重试保存进度'}).press('Enter');
  await expect(page.locator('#notice-progress')).toContainText('已保存');
});
test('脚本故障时保持安全禁用，直接打开仍可练习',async({page})=>{
  await page.route('**/generative-public-notices-model.js',r=>r.abort());
  await page.reload();
  await expect(page.getByRole('button',{name:'提交当前判断'})).toBeDisabled();
  await expect(page.locator('#notice-load')).toBeVisible();
  if(base) return;
  await page.unroute('**/generative-public-notices-model.js');
  await page.goto(pathToFileURL(path.join(process.cwd(),topic)).href);
  await views(page);
  await expect(page.locator('#notice-draft')).toContainText('东门站');
  await expect(page.getByRole('button',{name:'提交当前判断'})).toBeEnabled();
});
