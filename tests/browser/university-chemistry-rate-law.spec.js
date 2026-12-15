const {test,expect}=require('@playwright/test');
const path=require('node:path');
const topic='chemistry/uni/kinetics.html';
const url=process.env.KV_PUBLISHED_BASE_URL ? new URL(topic,process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href : '/'+topic;
test.beforeEach(async ({page},info)=>{
  if(info.project.name==='mobile') await page.setViewportSize({width:320,height:760});
  await page.goto(url);
  await page.getByRole('button',{name:/速率方程/}).press('Enter');
});

test('比较初始速率推断级数、单位与预测',async({page},info)=>{
  await expect(page.locator('#rate-law-chart .rate-row')).toHaveCount(4);
  await expect(page.locator('#collision-chart')).toBeHidden();
  const form=page.locator('#rate-law-form'), feedback=page.locator('#rate-feedback');
  await page.locator('#rate-m').selectOption('1');
  await page.locator('#rate-n').selectOption('1');
  await form.getByRole('button',{name:'检查速率方程'}).press('Enter');
  await expect(feedback).toContainText('实验 1 与 2');
  await page.locator('#rate-m').selectOption('2');
  await page.locator('#rate-k').fill('20');
  await page.locator('#rate-unit').selectOption('s-1');
  await form.getByRole('button',{name:'检查速率方程'}).press('Enter');
  await expect(feedback).toContainText('总级数');
  await page.locator('#rate-unit').selectOption('L2-mol-2-s-1');
  await page.locator('#rate-prediction').fill('0.18');
  await form.getByRole('button',{name:'检查速率方程'}).press('Enter');
  await expect(feedback).toContainText('预测速率为 0.18');
  if(process.env.KV_CAPTURE_RATE_LAW==='1'){
    const width=info.project.name==='mobile'?320:1280;
    await page.locator('.stage').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/rate-law-'+width+'.png')});
  }
  await page.locator('#rate-n').selectOption('0');
  await expect(feedback).toBeEmpty();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
});

test('速率页签切换保留碰撞与催化练习',async({page})=>{
  await page.getByRole('button',{name:/碰撞理论/}).press('Enter');
  await expect(page.locator('#rate-law-chart')).toBeHidden();
  await expect(page.locator('#collision-chart')).toBeVisible();
  await page.getByRole('button',{name:/催化机理/}).press('Enter');
  await expect(page.locator('#cat-readings')).toContainText('催化正向 50');
});

test('速率模型加载失败时其他页签仍可操作',async({page})=>{
  await page.route('**/rate-law-model.js',r=>r.abort());
  await page.reload();
  await page.getByRole('button',{name:/速率方程/}).press('Enter');
  await expect(page.locator('#panelArea')).toContainText('模型未加载');
  await page.getByRole('button',{name:/碰撞理论/}).press('Enter');
  await expect(page.locator('#collision-chart')).toBeVisible();
});

test('积分规律按级数更新浓度图与半衰期',async({page})=>{
  await page.locator('#integrated-laws summary').press('Enter');
  await page.locator('#integrated-order').selectOption('1');
  await expect(page.locator('#integrated-reading')).toContainText('约 6.93 s');
  await page.locator('#integrated-time').fill('10');
  await expect(page.locator('#integrated-reading')).toContainText('0.368 mol/L');
  await page.locator('#integrated-order').selectOption('2');
  await expect(page.locator('#integrated-reading')).toContainText('0.500 mol/L');
  await page.locator('#integrated-order').selectOption('0');
  await expect(page.locator('#integrated-reading')).toContainText('0.000 mol/L');
  await expect(page.locator('#integrated-plot polyline')).toHaveCount(1);
});
