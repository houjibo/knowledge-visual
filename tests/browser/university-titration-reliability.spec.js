const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');

const topic='chemistry/uni/07-titration.html';
const url=process.env.KV_PUBLISHED_BASE_URL
  ? new URL(topic,process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/'+topic;

test.beforeEach(async({page},info)=>{
  await page.addInitScript(()=>localStorage.removeItem('kv-chemistry-uni-progress'));
  await page.setViewportSize({width:320,height:760});
  await page.goto(url);
});

async function exploreLearningTasks(page){
  await page.getByRole('tab',{name:'滴定曲线'}).click();
  await page.locator('#dropVolumeSlider').evaluate(element=>{
    element.value='1';
    element.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.getByRole('tab',{name:'指示剂选择'}).click();
  await page.locator('#useCurrentPH').click();
  await page.getByRole('tab',{name:'计算练习'}).click();
  await page.locator('#calcBtn').click();
  await page.getByRole('tab',{name:'测试'}).click();
}

test('重置停止滴定并恢复体积、pH与进度读数',async({page})=>{
  await page.locator('#speedSlider').fill('5');
  await page.getByRole('button',{name:'开始滴定'}).click();
  await page.waitForFunction(()=>Number(document.querySelector('#currentVol').textContent)>=1);
  await expect(page.locator('#titrationProgress')).not.toHaveText('0%');
  await page.getByRole('button',{name:'重置'}).click();
  await expect(page.locator('#currentVol')).toHaveText('0.00');
  await expect(page.locator('#currentPH')).toHaveText('13.00');
  await expect(page.locator('#titrationProgress')).toHaveText('0%');
  const resetVol=await page.locator('#currentVol').textContent();
  await page.waitForTimeout(80);
  await expect(page.locator('#currentVol')).toHaveText(resetVol);
});

test('非法计算输入清除旧结果并定位到首个错误字段',async({page})=>{
  await page.getByRole('tab',{name:'计算练习'}).click();
  const result=page.locator('#calcResult');
  const stdConc=page.locator('#stdConc');
  await page.locator('#stdVol').fill('50');
  await page.locator('#calcBtn').click();
  await expect(result).toContainText('50.00 mL');

  await stdConc.fill('0');
  await page.locator('#calcBtn').click();
  await expect(result).toContainText('请检查输入');
  await expect(result).not.toContainText(/NaN|Infinity|等当点体积：0\.00/);
  await expect(stdConc).toHaveAttribute('aria-invalid','true');
  await expect(stdConc).toBeFocused();

  await stdConc.fill('0.1');
  await page.locator('#stdVol').fill('');
  await page.locator('#calcBtn').click();
  await expect(result).toContainText('请检查输入');
  await expect(result).not.toContainText(/NaN|Infinity/);
  await expect(page.locator('#stdVol')).toHaveAttribute('aria-invalid','true');

  await page.locator('#stdVol').fill('-5');
  await page.locator('#calcBtn').click();
  await expect(result).toContainText('请检查输入');
  await expect(result).not.toContainText(/NaN|Infinity|mL/);

  await page.locator('#stdVol').fill('50');
  await page.locator('#calcBtn').click();
  await expect(result).toContainText('50.00 mL');
  await expect(page.locator('#stdVol')).not.toHaveAttribute('aria-invalid','true');
});

test('五题首答只计一次，订正后须重新开启一轮才可达标',async({page})=>{
  const key=()=>page.evaluate(()=>PageProgress.isDone('07-titration'));
  await exploreLearningTasks(page);
  await page.getByRole('tab',{name:'测试'}).click();
  const correct=[1,1,0,1,1];
  for(let question=0;question<correct.length;question++) {
    const options=page.locator('#quizOptions button');
    await options.nth((correct[question]+1)%4).click();
    await expect(page.locator('#quizFeedback')).toContainText('答错');
    await options.nth(correct[question]).click();
    await expect(page.locator('#quizFeedback')).toContainText('订正');
    if(question<correct.length-1) await page.getByRole('button',{name:'下一题'}).click();
  }
  for(let question=0;question<correct.length-1;question++) {
    await page.getByRole('button',{name:'上一题'}).click();
  }
  await page.locator('#quizOptions button').nth(correct[0]).click();
  expect(await key()).toBe(false);

  await page.getByRole('button',{name:'重新挑战'}).click();
  await expect(page.locator('#quizScore')).toContainText('0/5');
  await exploreLearningTasks(page);
  for(let question=0;question<correct.length;question++) {
    await page.locator('#quizOptions button').nth(correct[question]).click();
    if(question<correct.length-1) await page.getByRole('button',{name:'下一题'}).click();
  }
  expect(await key()).toBe(true);
  await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('仅答对测验不计完成，需实际完成三项练习',async({page})=>{
  await page.getByRole('tab',{name:'测试'}).click();
  const correct=[1,1,0,1,1];
  for(let question=0;question<correct.length;question++){
    await page.locator('#quizOptions button').nth(correct[question]).click();
    if(question<correct.length-1) await page.getByRole('button',{name:'下一题'}).click();
  }
  expect(await page.evaluate(()=>PageProgress.isDone('07-titration'))).toBe(false);
  await expect(page.locator('#done-mark')).toBeEmpty();
  await exploreLearningTasks(page);
  expect(await page.evaluate(()=>PageProgress.isDone('07-titration'))).toBe(true);
  await expect(page.locator('#done-mark')).toContainText('已完成');
});

test('进度存储拒绝时显示未保存并允许重试落盘',async({page})=>{
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    let reject=true;
    Storage.prototype.setItem=function(key,value){
      if(reject&&key==='kv-chemistry-uni-progress') throw new DOMException('storage denied','SecurityError');
      return original.call(this,key,value);
    };
    window.allowProgressWrite=()=>{reject=false;};
  });
  await exploreLearningTasks(page);
  const correct=[1,1,0,1,1];
  for(let question=0;question<correct.length;question++){
    await page.locator('#quizOptions button').nth(correct[question]).click();
    if(question<correct.length-1) await page.getByRole('button',{name:'下一题'}).click();
  }
  await expect(page.locator('#done-mark')).toContainText('尚未保存');
  await expect(page.locator('#retryDone')).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('kv-chemistry-uni-progress'))).toBeNull();
  await page.evaluate(()=>window.allowProgressWrite());
  await page.locator('#retryDone').click();
  await expect(page.locator('#done-mark')).toHaveText('✓ 已完成');
  await expect(page.locator('#retryDone')).toBeHidden();
  expect(await page.evaluate(()=>PageProgress.isDone('07-titration'))).toBe(true);
});

test('页签、滴定模式和题目均可键盘操作，窄屏不横向溢出',async({page})=>{
  await page.getByRole('tab',{name:'滴定曲线'}).focus();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab',{name:'测试'})).toHaveAttribute('aria-selected','true');
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab',{name:'滴定曲线'})).toHaveAttribute('aria-selected','true');

  await page.getByRole('button',{name:'弱酸-强碱'}).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button',{name:'弱酸-强碱'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#currentPH')).toHaveText('2.88');
  await page.locator('#dropVolumeSlider').evaluate(element=>{
    element.value='12.5';
    element.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(page.locator('#currentVol')).toHaveText('12.50');
  await expect(page.locator('#currentPH')).toHaveText('4.76');
  await page.getByRole('tab',{name:'指示剂选择'}).click();
  await page.locator('#useCurrentPH').click();
  await expect(page.locator('#indicatorPHVal')).toHaveText('4.8');

  await page.getByRole('tab',{name:'测试'}).click();
  const firstOption=page.locator('#quizOptions button').first();
  await firstOption.focus();
  await page.keyboard.press('Space');
  await expect(firstOption).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('320px 下曲线初态和全部主题均无根级横向溢出',async({page})=>{
  const assertNoRootOverflow=async()=>{
    const width=await page.evaluate(()=>document.documentElement.scrollWidth);
    expect(width,`根元素横向宽度应不超过 320px，当前为 ${width}px`).toBeLessThanOrEqual(320);
  };
  await expect(page.locator('#curveCanvas')).toBeVisible();
  await assertNoRootOverflow();

  for (const name of ['指示剂选择','计算练习','测试','滴定曲线']) {
    await page.getByRole('tab',{name}).click();
    await assertNoRootOverflow();
  }
});

test('直接文件和发布子路径均可运行滴定页',async({page})=>{
  test.skip(Boolean(process.env.KV_PUBLISHED_BASE_URL),'公网路径由发布后专项验证');
  const file=pathToFileURL(resolve(__dirname,'../../chemistry/uni/07-titration.html')).href;
  await page.goto(file);
  await expect(page.getByRole('tab',{name:'滴定曲线'})).toHaveAttribute('aria-selected','true');
  await page.getByRole('tab',{name:'计算练习'}).click();
  await page.locator('#calcBtn').click();
  await expect(page.locator('#calcResult')).toContainText('25.00 mL');

  const server=await startReleaseServer();
  try {
    const response=await page.goto(server.origin+'/knowledge-visual/'+topic);
    expect(response.status()).toBe(200);
    await expect(page.getByRole('tab',{name:'滴定曲线'})).toHaveAttribute('aria-selected','true');
    await page.getByRole('tab',{name:'计算练习'}).click();
    await page.locator('#calcBtn').click();
    await expect(page.locator('#calcResult')).toContainText('25.00 mL');
  } finally { await server.close(); }
});
