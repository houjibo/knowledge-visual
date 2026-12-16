const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='math/middle/inverse-function.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
const answers={difference:'negative',denominator:'positive',order:'positive',positive:'down',negative:'up',cross:'no'};
async function open(page,location=url){
  await page.goto(location);
  const tab=page.locator('[data-tab="plot"]');await expect(tab).toBeEnabled();await tab.press('Enter');
  await page.locator('#inverse-proof summary').press('Enter');
}
async function answer(page,wrong=false){
  for(const [key,value] of Object.entries(answers))
    await page.locator('#proof-'+key+' input[value="'+(wrong&&key==='cross'?'yes':value)+'"]').check();
  await page.locator('#proof-submit').press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
test('同支代数解释适用于正负系数并显示跨零反例',async({page})=>{
  await open(page);
  await page.locator('#proof-k').fill('-2.5');
  await page.locator('#proof-x1').fill('-4');
  await page.locator('#proof-x2').fill('-1');
  await answer(page,true);
  await expect(page.locator('#proof-cross')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#inverse-proof-result')).toBeHidden();
  await answer(page);
  await expect(page.locator('#inverse-proof-result')).toContainText('−k(x₂ − x₁)/(x₁x₂)');
  await expect(page.locator('#inverse-proof-result')).toContainText('不能用它反驳');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  const geometry=await page.locator('#proof-difference label').first().evaluate(label=>({
    radio:label.querySelector('input').getBoundingClientRect().width,
    text:label.querySelector('span').getBoundingClientRect().width
  }));
  expect(geometry.radio).toBeLessThanOrEqual(24);expect(geometry.text).toBeGreaterThan(80);
  if(process.env.KV_CAPTURE_INVERSE_PROOF==='1')
    await page.locator('#inverse-proof').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/inverse-proof-'+(test.info().project.name==='mobile'?320:1280)+'.png')});
  await page.locator('#proof-example-positive').click();await answer(page);
  await expect(page.locator('#inverse-proof-result')).toBeVisible();
  await page.locator('#proof-example-negative').click();await answer(page);
  await expect(page.locator('#inverse-proof-result')).toBeVisible();
});
test('零、跨零、顺序及修改后的旧结果被拒绝',async({page})=>{
  await open(page);
  await page.locator('#proof-k').fill('0');await page.locator('#proof-x1').fill('-1');await page.locator('#proof-x2').fill('1');
  await page.locator('#proof-submit').click();await expect(page.locator('#proof-k')).toBeFocused();
  await page.locator('#proof-k').fill('6');await page.locator('#proof-submit').click();
  await expect(page.locator('#inverse-proof-feedback')).toContainText('同一支');
  await page.locator('#proof-x1').fill('2');await page.locator('#proof-x2').fill('1');
  await page.locator('#proof-submit').click();await expect(page.locator('#inverse-proof-feedback')).toContainText('x₁ < x₂');
  await page.locator('#proof-x2').fill('3');await answer(page);
  await page.locator('#proof-k').fill('-6');await expect(page.locator('#inverse-proof-result')).toBeHidden();
  await page.getByRole('button',{name:'清空解释'}).click();await expect(page.locator('#proof-k')).toHaveValue('');
});
test('文件直开与发布子路径保留证明任务',async({page})=>{
  test.skip(Boolean(base),'本地发布路径检查');
  const release=await startReleaseServer();
  try{
    await open(page,pathToFileURL(path.resolve(topic)).href);
    await page.locator('#proof-example-positive').click();await answer(page);
    await expect(page.locator('#inverse-proof-result')).toBeVisible();
    await open(page,release.base+topic);
    await page.locator('#proof-example-negative').click();await answer(page);
    await expect(page.locator('#inverse-proof-result')).toBeVisible();
  }finally{await release.close();}
});
test('模型缺失时禁止假完成且其他模式可用',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/inverse-branch-proof.js',route=>route.abort());
  await open(page);await expect(page.locator('#proof-submit')).toBeDisabled();
  await expect(page.locator('#inverse-proof-feedback')).toContainText('暂不可用');
  await page.locator('[data-tab="graph"]').click();await expect(page.locator('#graph')).toBeVisible();
});
