const {test,expect}=require('@playwright/test');
const path=require('node:path');
const published=process.env.KV_PUBLISHED_BASE_URL;
const topic=published?new URL('math/high/statistics.html',published.replace(/\/?$/,'/')).href:'/math/high/statistics.html';
const fragment='#statistics-sample-variance';
async function open(page){await page.goto(topic+fragment);await expect(page.locator(fragment)).toHaveAttribute('open','');}
async function compute(page,mean,sum,variance){
  await page.locator('#sv-mean').fill(String(mean));await page.locator('#sv-check-mean').click();
  await expect(page.locator('#sv-detail')).toBeVisible();
  await page.locator('#sv-sum').fill(String(sum));await page.locator('#sv-variance').fill(String(variance));
  await page.locator('#sv-check-variance').click();
}
test('同均值样本的离差和方差逐组核对',async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
  await open(page);
  for(const [i,values,sum,variance] of [[0,[4,4,6,6],4,1],[1,[2,4,6,8],20,5],[2,[3,7,5,5],8,2]]){
    await page.locator('#sv-case').selectOption(String(i));
    await expect(page.locator('#sv-detail')).toBeHidden();
    await page.locator('#sv-mean').fill('4');await page.locator('#sv-check-mean').click();
    await expect(page.locator('#sv-status')).toContainText('均值需');await expect(page.locator('#sv-detail')).toBeHidden();
    await compute(page,5,sum,variance);
    await expect(page.locator('#sv-status')).toContainText('计算相符');
    await expect(page.locator('#sv-rows tr td:nth-child(2)')).toHaveText(values.map(String));
    await page.locator('#sv-variance').fill(String(sum/3));await page.locator('#sv-check-variance').click();
    await expect(page.locator('#sv-status')).toContainText('请核对');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_SAMPLE_VARIANCE==='1'){
    await page.locator('#sv-case').selectOption('1');await compute(page,5,20,5);
    await page.addStyleTag({content:'*, *::before, *::after { animation: none !important; transition: none !important; }'});
    await page.locator(fragment).screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/statistics-sample-variance-'+(info.project.name==='mobile'?320:1280)+'.png')});
  }
});
test('修改均值或切换样本使旧结果失效',async({page})=>{
  await open(page);await compute(page,5,4,1);
  await page.locator('#sv-mean').fill('6');await expect(page.locator('#sv-detail')).toBeHidden();
  await page.locator('#sv-case').selectOption('1');await expect(page.locator('#sv-mean')).toHaveValue('');
  await expect(page.locator('#sv-status')).toContainText('先根据');
});
test('模型失败时保留说明且不允许核对',async({page})=>{
  test.skip(!!published,'故障注入仅在本地执行');
  await page.route('**/statistics-sample-variance-model.js',route=>route.abort());
  await open(page);await expect(page.locator('#sv-status')).toContainText('模型未加载');
  await expect(page.locator('#sv-check-mean')).toBeDisabled();await expect(page.locator('#sv-case')).toBeDisabled();
});
test('直接入口展开任务且键盘可核对',async({page})=>{
  await open(page);await page.locator('#sv-mean').fill('5');await page.locator('#sv-check-mean').press('Enter');
  await expect(page.locator('#sv-detail')).toBeVisible();
  await page.locator('#sv-sum').fill('4');await page.locator('#sv-variance').fill('1');
  await page.locator('#sv-check-variance').press('Enter');await expect(page.locator('#sv-status')).toContainText('计算相符');
});
