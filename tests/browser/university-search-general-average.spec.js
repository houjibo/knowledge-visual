const {test,expect}=require('@playwright/test');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic='computer/uni/search-average.html',base=process.env.KV_PUBLISHED_BASE_URL;
const url=base?new URL(topic,base.replace(/\/?$/,'/')).href:'/'+topic;
async function openGeneral(page){const step=page.locator('#average-general-step');if(!(await step.evaluate(element=>element.open)))await step.locator('summary').first().click();}
async function fill(page,n,p,linear,binary,bound='linear-log'){
  await openGeneral(page);
  await page.locator('#general-size').fill(String(n));
  await page.locator('#general-probability').selectOption(String(p));
  await page.locator('#general-linear').fill(linear);
  await page.locator('#general-binary').fill(binary);
  await page.locator('#general-bound').selectOption(bound);
}
async function check(page){await openGeneral(page);await page.getByRole('button',{name:'核对一般规模预测'}).press('Enter');}
test.beforeEach(async({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
});
test('一般规模预测订正并展示条件平均和总平均',async({page},info)=>{
  await page.goto(url);
  await check(page);await expect(page.locator('#general-linear')).toBeFocused();
  await fill(page,8,2,'25/4','3','both-log');await check(page);
  await expect(page.locator('#general-binary')).toHaveAttribute('aria-invalid','true');
  await expect(page.locator('#general-bound')).toHaveAttribute('aria-invalid','true');
  await page.locator('#general-binary').fill('421/144');
  await page.locator('#general-bound').selectOption('linear-log');await check(page);
  await expect(page.locator('#general-average-result')).toContainText('S=21，缺失次数总和 F=29');
  await expect(page.locator('#general-average-result')).toContainText('二分 421/144');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_GENERAL_AVERAGE==='1') await page.locator('[aria-labelledby="general-average-title"]').screenshot({
    path:path.join(process.cwd(),'docs/assessments/evidence/search-general-average-'+(info.project.name==='mobile'?320:1280)+'.png')
  });
  await page.locator('#general-probability').selectOption('0');
  await expect(page.locator('#general-average-result')).toBeHidden();
  await fill(page,7,0,'7','3');await check(page);
  await expect(page.locator('#general-average-result')).toContainText('组概率为零，条件均值未定义');
  await fill(page,1,4,'1','1');await check(page);
  await expect(page.locator('#general-average-result')).toContainText('缺失组均匀均值（组概率为零');
});
test('一般规模边界与推导可键盘查看',async({page})=>{
  await page.goto(url);
  await openGeneral(page);
  await page.getByText('查看二分次数总和的推导').press('Enter');
  await expect(page.getByText(/相减并归纳得/)).toBeVisible();
  await fill(page,1000001,2,'1','1');await check(page);
  await expect(page.locator('#general-size')).toHaveAttribute('aria-invalid','true');
  await fill(page,8,2,'50/8','0/0');await check(page);
  await expect(page.locator('#general-binary')).toHaveAttribute('aria-invalid','true');
  await page.locator('#general-binary').fill('842/288');await check(page);
  await expect(page.locator('#general-average-result')).toBeVisible();
});
test('一般模型故障保留有限实验并支持文件与发布路径',async({page})=>{
  if(base){await page.goto(url);await fill(page,8,2,'25/4','421/144');await check(page);
    await expect(page.locator('#general-average-result')).toBeVisible();return;}
  const server=await startReleaseServer();
  try{
    for(const entry of [pathToFileURL(path.join(process.cwd(),topic)).href,new URL(topic,server.base).href]){
      await page.goto(entry);await fill(page,8,2,'25/4','421/144');await check(page);
      await expect(page.locator('#general-average-result')).toBeVisible();
    }
    await page.route('**/search-general-average-model.js',r=>r.abort());await page.goto(url);
    await openGeneral(page);
    await expect(page.getByRole('button',{name:'核对一般规模预测'})).toBeDisabled();
    await expect(page.locator('#general-average-status')).toContainText('未加载');
    await expect(page.getByRole('button',{name:'应用全部权重'})).toBeEnabled();
  }finally{await server.close();}
});
