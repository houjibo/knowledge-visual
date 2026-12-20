const {test,expect}=require('@playwright/test');
const path=require('node:path');
const published=process.env.KV_PUBLISHED_BASE_URL;
const topic=published?new URL('ai/uni/neuron-forward-pass.html',published.replace(/\/?$/,'/')).href:'/ai/uni/neuron-forward-pass.html';
const cases=[['ai','search'],['ml','fit'],['deep','layers'],['none','arithmetic'],['unknown','missing'],['deep','pretrained']];
async function open(page){await page.goto(topic+'#learning-types');await expect(page.locator('#lt-check')).toBeEnabled();}
test('六个案例区分类别和依据，换题清除旧选择',async({page},info)=>{
  if(info.project.name==='mobile')await page.setViewportSize({width:320,height:760});
  await open(page);
  for(const [i,[type,reason]] of cases.entries()){
    await page.locator('#lt-case').selectOption(String(i));
    await expect(page.locator('#lt-type')).toHaveValue('');
    await page.locator('#lt-check').click();await expect(page.locator('#lt-status')).toContainText('请先选择');
    await page.locator('#lt-type').selectOption(type);await page.locator('#lt-reason').selectOption(reason);
    await page.locator('#lt-check').click();await expect(page.locator('#lt-status')).toContainText('类别与依据相符');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(await page.evaluate(()=>innerWidth));
  if(process.env.KV_CAPTURE_LEARNING_TYPES==='1'){
    await page.locator('#learning-types').screenshot({path:path.join(process.cwd(),'docs/assessments/evidence/learning-types-'+(info.project.name==='mobile'?320:1280)+'.png')});
  }
});
test('错误类别与依据分别反馈，键盘可核对',async({page})=>{
  await open(page);await page.locator('#lt-type').selectOption('deep');await page.locator('#lt-reason').selectOption('search');
  await page.locator('#lt-check').press('Enter');await expect(page.locator('#lt-status')).toContainText('最具体');
  await page.locator('#lt-type').selectOption('ai');await page.locator('#lt-reason').selectOption('fit');
  await page.locator('#lt-check').press('Enter');await expect(page.locator('#lt-status')).toContainText('类别相符');
});
test('模型失败时保持控件禁用，原神经元计算可用',async({page})=>{
  test.skip(!!published,'故障注入仅在本地执行');
  await page.route('**/learning-types-model.js',route=>route.abort());await page.goto(topic);
  await expect(page.locator('#lt-status')).toContainText('模型未加载');await expect(page.locator('#lt-check')).toBeDisabled();
  await page.locator('#calculate-button').click();await expect(page.locator('#z-output')).not.toHaveText('—');
});
