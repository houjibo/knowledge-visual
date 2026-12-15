const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='chemistry/middle/06-equation.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function open(page,entry=url){
  await page.goto(entry);
  await page.getByRole('button',{name:/方程式配平/}).press('Enter');
  await expect(page.getByRole('button',{name:'核对组成'})).toBeEnabled();
}
async function fill(page,a,b,formula,reason='atoms'){
  await page.locator('#rc-first').fill(a);await page.locator('#rc-second').fill(b);
  await page.locator('#rc-formula').selectOption(formula);await page.locator('#rc-reason').selectOption(reason);
}
async function submit(page){await page.getByRole('button',{name:'核对组成'}).press('Enter');}
test.beforeEach(async({page},info)=>{if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});});
test('由反应物原子数推断产物并订正',async({page},info)=>{
  await open(page);
  await expect(page.locator('#rc-equation')).toHaveText('2H₂ + O₂ → 2X');
  await submit(page);await expect(page.locator('#rc-first')).toHaveAttribute('aria-invalid','true');
  await fill(page,'4','2','H₂O');await submit(page);
  await expect(page.locator('#rc-feedback')).toContainText('除以');
  await fill(page,'２','１','H₂O₂');await submit(page);
  await expect(page.locator('#rc-formula')).toHaveAttribute('aria-invalid','true');
  await fill(page,'２','１','H₂O','mass');await submit(page);
  await expect(page.locator('#rc-reason')).toHaveAttribute('aria-invalid','true');
  await page.locator('#rc-reason').selectOption('atoms');await submit(page);
  await expect(page.locator('#rc-working')).toContainText('4 ÷ 2 = 2');
  await expect(page.locator('#rc-answer')).toContainText('H₂O');
  const size=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
  expect(size.scroll).toBe(size.width);
  if(process.env.KV_CAPTURE_REACTION==='1') await page.locator('#rc-lab').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/reaction-composition-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#rc-first').fill('1');await expect(page.locator('#rc-result')).toBeHidden();
});
test('反应草稿分别保留并重做当前任务',async({page})=>{
  await open(page);await fill(page,'2','1','H₂O');await submit(page);
  await page.locator('#rc-case').selectOption('carbon');
  await expect(page.locator('#rc-first')).toHaveValue('');
  await fill(page,'1','2','CO₂');await submit(page);await expect(page.locator('#rc-answer')).toContainText('CO₂');
  await page.locator('#rc-case').selectOption('water');
  await expect(page.locator('#rc-first')).toHaveValue('2');
  await page.getByRole('button',{name:'重做本反应'}).press('Enter');
  await expect(page.locator('#rc-first')).toBeFocused();await expect(page.locator('#rc-first')).toHaveValue('');
  await page.locator('#rc-case').selectOption('carbon');await expect(page.locator('#rc-second')).toHaveValue('2');
  await submit(page);await expect(page.locator('#rc-result')).toBeVisible();
});
test('脚本故障保留原有配平与文件发布路径',async({page})=>{
  if(base){await open(page);return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);await fill(page,'2','1','H₂O');await submit(page);
      await expect(page.locator('#rc-result')).toBeVisible();
    }
    await page.route('**/reaction-composition-model.js',r=>r.abort());await page.goto(url);
    await page.getByRole('button',{name:/方程式配平/}).press('Enter');
    await expect(page.getByRole('button',{name:'核对组成'})).toBeDisabled();
    await expect(page.locator('#rc-load')).toBeVisible();
    await expect(page.getByRole('button',{name:/检查/}).first()).toBeEnabled();
  }finally{await server.close();}
});
