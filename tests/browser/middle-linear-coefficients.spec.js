const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='math/middle/linear-function.html';
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;

async function open(page,entry=url) {
  await page.goto(entry);
  await page.locator('[data-tab=tab3]').press('Enter');
  await expect(page.getByRole('button',{name:'检查一次函数'})).toBeEnabled();
}
async function fill(page,k,b,prediction,domain='bounded') {
  await page.getByLabel('变化率 k').fill(k);
  await page.getByLabel('纵轴截距 b').fill(b);
  await page.locator('#linear-lab-prediction').fill(prediction);
  await page.getByLabel('自变量范围').selectOption(domain);
}
async function submit(page) {
  await page.getByRole('button',{name:'检查一次函数'}).press('Enter');
}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('由水量记录求系数并订正预测和范围',async({page})=>{
  await open(page);
  await expect(page.locator('#linear-lab-record')).toContainText('第 4 分钟剩 4 升');
  await expect(page.locator('#linear-lab-k')).toHaveAttribute('inputmode','text');
  await submit(page);
  await expect(page.locator('#linear-lab-k')).toHaveAttribute('aria-invalid','true');
  await fill(page,'2','12','2'); await submit(page);
  await expect(page.locator('#linear-lab-feedback')).toContainText('求 k');
  await fill(page,'−２','10','2'); await submit(page);
  await expect(page.locator('#linear-lab-feedback')).toContainText('求 b');
  await fill(page,'−２','12','4'); await submit(page);
  await expect(page.locator('#linear-lab-feedback')).toContainText('预测值');
  await fill(page,'−２','12','2','nonnegative'); await submit(page);
  await expect(page.locator('#linear-lab-feedback')).toContainText('起点和终点');
  await page.getByLabel('自变量范围').selectOption('bounded'); await submit(page);
  await expect(page.locator('#linear-lab-working')).toContainText('= -2');
  await expect(page.locator('#linear-lab-answer')).toContainText('x = 5 时 y = 2');
  await expect(page.locator('#linear-lab-graph circle')).toHaveCount(3);
  const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
  expect(geometry.scroll).toBe(geometry.width);
  if(process.env.KV_CAPTURE_LINEAR_LAB==='1'){
    const width=geometry.width===320?320:1280;
    await page.locator('#linear-lab').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/linear-coefficients-'+width+'.png')});
  }
  await page.getByLabel('纵轴截距 b').fill('11');
  await expect(page.locator('#linear-lab-result')).toBeHidden();
  await expect(page.locator('#linear-lab-feedback')).toBeEmpty();
});
test('两种情境独立保留草稿并可重做',async({page})=>{
  await open(page);
  await fill(page,'-2','12','2'); await submit(page);
  await page.getByLabel('选择情境').selectOption('fare');
  await expect(page.locator('#linear-lab-k')).toHaveValue('');
  await fill(page,'3','8','26'); await submit(page);
  await expect(page.locator('#linear-lab-answer')).toContainText('x = 6 时 y = 26');
  await page.getByLabel('选择情境').selectOption('tank');
  await expect(page.locator('#linear-lab-k')).toHaveValue('-2');
  await expect(page.locator('#linear-lab-result')).toBeHidden();
  await page.getByRole('button',{name:'重做本情境'}).press('Enter');
  await expect(page.locator('#linear-lab-k')).toBeFocused();
  await expect(page.locator('#linear-lab-b')).toHaveValue('');
  await page.getByLabel('选择情境').selectOption('fare');
  await expect(page.locator('#linear-lab-prediction')).toHaveValue('26');
  await page.locator('[data-tab=tab2]').press('Enter');
  await page.locator('[data-tab=tab3]').press('Enter');
  await expect(page.locator('#linear-lab-prediction')).toHaveValue('26');
  await submit(page);
  await expect(page.locator('#linear-lab-result')).toBeVisible();
  await page.locator('[data-tab=tab4]').press('Enter');
  await expect(page.locator('#canvas4')).toBeVisible();
});
test('脚本异常时保留原有图像和测验',async({page})=>{
  await page.route('**/linear-coefficients-model.js',route=>route.abort());
  await page.goto(url);
  await page.locator('[data-tab=tab3]').press('Enter');
  await expect(page.getByRole('button',{name:'检查一次函数'})).toBeDisabled();
  await expect(page.locator('#linear-lab-load')).toBeVisible();
  await page.locator('[data-tab=tab1]').press('Enter');
  await expect(page.locator('#canvas1')).toBeVisible();
  await page.getByRole('button',{name:'第二象限'}).press('Enter');
  await expect(page.getByRole('button',{name:'第二象限'})).toHaveClass(/correct/);
});
test('练习支持直接文件与发布子路径',async({page})=>{
  if(base) { await open(page); return; }
  const server=await startReleaseServer();
  try {
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await open(page,entry);
      await fill(page,'-2','12','2'); await submit(page);
      await expect(page.locator('#linear-lab-result')).toBeVisible();
    }
  } finally {await server.close();}
});
