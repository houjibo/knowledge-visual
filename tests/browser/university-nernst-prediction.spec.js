const {test,expect}=require('@playwright/test');
const {startReleaseServer}=require('./release-server');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const topic='chemistry/uni/electrochem.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
});
function answer(zinc,copper){
  const q=zinc/copper;
  const e=0.3402-(-0.7628)-(8.314462618*298.15/(2*96485.33212))*Math.log(q);
  return {q,e,compare:q===1?'equal':q>1?'lower':'higher'};
}
async function fill(page,zinc,copper){
  const a=answer(zinc,copper);
  await page.locator('#nernst-q').fill(String(a.q));
  await page.locator('#nernst-e').fill(a.e.toFixed(3));
  await page.locator('#nernst-compare').selectOption(a.compare);
  await page.locator('#nernst-check').click();
  await expect(page.locator('#nernst-feedback')).toContainText('判断正确');
}
test('四种浓度下预测反应商、电势和标准电势比较',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#nernst-check').press('Enter');
  await expect(page.locator('#nernst-feedback')).toContainText('请填写');
  for(const [id,zinc,copper] of [['standard',1,1],['product-rich',.1,.001],
    ['reactant-rich',.001,.1],['moderate-product',.1,.01]]){
    await page.locator('#nernst-case').selectOption(id);
    await fill(page,zinc,copper);
  }
  await page.locator('#nernst-reset').click();
  await expect(page.locator('#nernst-q')).toHaveValue('');
  const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,view:innerWidth}));
  expect(width.scroll).toBeLessThanOrEqual(width.view);
  expect(errors).toEqual([]);
});
test('计算约定和电极原理按需展开，任务控件保持可用',async({page})=>{
  await page.goto(url);
  const source=page.locator('#nernst-source');
  const principles=page.locator('#nernst-principles');
  await expect(source).not.toHaveAttribute('open','');
  await expect(principles).not.toHaveAttribute('open','');
  await expect(page.locator('#nernst-fields')).toBeEnabled();
  await page.locator('#nernst-source summary').click();
  await expect(source).toHaveAttribute('open','');
  await expect(source).toContainText('MIT 5.111 第 25 讲');
  await page.locator('#nernst-source summary').focus();
  await page.keyboard.press('Enter');
  await expect(source).not.toHaveAttribute('open','');
  await page.keyboard.press('Space');
  await expect(source).toHaveAttribute('open','');
  await page.locator('#nernst-principles summary').click();
  await expect(principles).toHaveAttribute('open','');
  await expect(principles).toContainText('负极（阳极）· 氧化');
  await page.locator('#nernst-principles summary').focus();
  await page.keyboard.press('Space');
  await expect(principles).not.toHaveAttribute('open','');
  await page.keyboard.press('Enter');
  await expect(principles).toHaveAttribute('open','');
  const summaryHeights=await page.locator('#nernst-source summary, #nernst-principles summary').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().height));
  expect(summaryHeights.every(height=>height>=44)).toBe(true);
  await page.locator('#nernst-case').selectOption('product-rich');
  await fill(page,.1,.001);
});
test('文件和发布子路径保留电势预测',async({page})=>{
  test.skip(Boolean(base),'本地路径检查');
  const server=await startReleaseServer();
  try{
    for(const address of [pathToFileURL(path.resolve(topic)).href,new URL(topic,server.base).href]){
      await page.goto(address);await page.locator('#nernst-case').selectOption('product-rich');
      await fill(page,.1,.001);
    }
  }finally{await server.close();}
});
test('模型缺失时原电化学练习仍可操作',async({page})=>{
  test.skip(Boolean(base),'本地故障注入');
  await page.route('**/nernst-prediction-model.js',route=>route.abort());
  await page.goto(url);
  await expect(page.locator('#nernst-fields')).toHaveAttribute('disabled','');
  await expect(page.locator('#nernst-check')).toBeDisabled();
  await page.locator('[data-mode="practice"]').click();
  await expect(page.locator('#sec-practice')).toBeVisible();
});
