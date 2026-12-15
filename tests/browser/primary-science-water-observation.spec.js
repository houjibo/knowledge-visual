const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const topic='science/matter-changes.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function fill(page,wrong=false){
  const answers={'a-color':'colorless','a-state':wrong?'solid':'liquid','a-odor':'none','b-color':'brown','b-state':'liquid','b-odor':'unrecorded'};
  for(const [key,value] of Object.entries(answers)) await page.locator('#water-'+key).selectOption(value);
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
});
test('核对水样记录、保留初次判断并比较',async({page},info)=>{
  const submit=page.getByRole('button',{name:'核对水样记录'});
  await submit.press('Enter');
  await expect(page.locator('#water-record-feedback')).toContainText('先填写');
  await fill(page,true); await submit.press('Enter');
  await expect(page.locator('#water-a-state')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#water-first-record')).toContainText('A 状态 固态');
  await page.locator('#water-a-state').selectOption('liquid'); await submit.press('Enter');
  await expect(page.locator('#water-current-record')).toContainText('A 状态 液态');
  await expect(page.locator('#water-first-record')).toContainText('A 状态 固态');
  await page.locator('#water-comparison').selectOption('same-all');
  await page.getByRole('button',{name:'核对比较'}).press('Enter');
  await expect(page.locator('#water-compare-feedback')).toContainText('再看');
  await page.locator('#water-comparison').selectOption('same-state-different-color');
  await page.getByRole('button',{name:'核对比较'}).press('Enter');
  await expect(page.locator('#water-compare-feedback')).toContainText('B 的气味未记录');
  const geometry=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,
    section:document.querySelector('#water-observation').getBoundingClientRect().toJSON()}));
  expect(geometry.scroll).toBe(geometry.viewport);
  if(info.project.name==='mobile') expect(geometry.viewport).toBe(320);
  expect(geometry.section.left).toBeGreaterThanOrEqual(0);
  expect(geometry.section.right).toBeLessThanOrEqual(geometry.viewport);
  if(process.env.KV_CAPTURE_WATER_OBSERVATION==='1'){
    const width=info.project.name==='mobile'?320:1280;
    await page.locator('#water-observation').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/water-observation-'+width+'.png')});
  }
  await page.getByRole('button',{name:'重做观察记录'}).press('Enter');
  await expect(page.locator('#water-first-record')).toBeHidden();
  await expect(page.locator('#water-compare')).toBeHidden();
  expect(await page.evaluate(()=>localStorage.getItem('kv-science-progress'))).toBeNull();
});
test('观察页签切换保留记录且不改变原测验',async({page})=>{
  await fill(page);
  await page.getByRole('button',{name:'核对水样记录'}).press('Enter');
  await page.getByRole('button',{name:/物态变化/}).press('Enter');
  await expect(page.locator('#water-observation')).toBeHidden();
  await page.getByRole('button',{name:/物质三态/}).press('Enter');
  await expect(page.locator('#water-current-record')).toContainText('B 颜色 褐色');
  await expect(page.locator('#quiz0')).toBeVisible();
});
test('模型未加载时保留说明和原页签',async({page})=>{
  await page.route('**/water-observation-model.js',r=>r.abort()); await page.reload();
  await expect(page.getByRole('button',{name:'核对水样记录'})).toBeDisabled();
  await expect(page.locator('#water-load')).toBeVisible();
  await page.getByRole('button',{name:/物态变化/}).press('Enter');
  await expect(page.locator('.section[data-section="1"]')).toBeVisible();
  if(base) return;
  await page.unroute('**/water-observation-model.js');
  await page.goto(pathToFileURL(path.join(process.cwd(),topic)).href);
  await expect(page.getByRole('button',{name:'核对水样记录'})).toBeEnabled();
});
