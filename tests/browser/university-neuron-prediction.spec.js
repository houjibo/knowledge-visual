const {test,expect}=require('@playwright/test');
const {answers,answerNeuronQuestion,completeNeuronPredictions}=require('./helpers/neuron-prediction');
const base=process.env.KV_PUBLISHED_BASE_URL||'',url=base+'ai/uni/neuron-forward-pass.html';
const stored=page=>page.evaluate(()=>localStorage.getItem('kv-ai-uni-progress'));
async function open(page){await page.goto(url);await expect(page.locator('#prediction-check')).toBeEnabled();}

test('神经元预测正常操作：自动演算与未完整首答不记练习',async({page})=>{
  await open(page);await page.locator('#calculate-button').press('Enter');await expect(page.locator('#z-output')).toHaveText('0.80');expect(await stored(page)).toBeNull();
  await expect(page.locator('#prediction-first')).toContainText('已看自动演算');
  for(const raw of['','1e0','0x10','0.7g']){
    await page.locator('#prediction-z').fill(raw);await page.locator('#prediction-relation-gt').check();await page.locator('#prediction-effect-dec').check();await page.locator('#prediction-check').press('Enter');
    await expect(page.locator('#prediction-feedback')).toContainText('尚未记首答');await expect(page.locator('#prediction-summary')).toContainText('首答正确0/3');
  }
  await expect(page.locator('#prediction-finish')).toBeDisabled();expect(await stored(page)).toBeNull();
});

test('神经元预测正常操作：借助首答错误保留且订正重复不改首答',async({page})=>{
  await open(page);await page.locator('#calculate-button').press('Enter');await answerNeuronQuestion(page,{...answers[0],z:'0.6'});
  const first=await page.locator('#prediction-first').innerText();expect(first).toContain('z=0.6');expect(first).toContain('已看自动演算');
  await answerNeuronQuestion(page,answers[0]);await expect(page.locator('#prediction-summary')).toContainText('当前核对正确1/3');await expect(page.locator('#prediction-summary')).toContainText('首答正确0/3');await expect(page.locator('#prediction-first')).toHaveText(first);
  await page.locator('#prediction-check').press('Enter');await expect(page.locator('#prediction-summary')).toContainText('当前核对正确1/3');
  await page.locator('#prediction-clear').press('Enter');await expect(page.locator('#prediction-summary')).toContainText('当前核对正确0/3');await expect(page.locator('#prediction-first')).toHaveText(first);expect(await stored(page)).toBeNull();
});

test('神经元预测正常操作：正负零与变化方向分开，三题后显式记录',async({page})=>{
  await open(page);
  for(const[i,answer]of answers.entries()){
    await answerNeuronQuestion(page,answer);await expect(page.locator('#prediction-feedback')).toContainText('加权和正确；范围正确；变化方向正确');await expect(page.locator('#prediction-summary')).toContainText(`当前核对正确${i+1}/3`);expect(await stored(page)).toBeNull();
    if(i<2)await expect(page.locator('#prediction-finish')).toBeDisabled();
  }
  await expect(page.locator('#prediction-feedback')).toContainText('输入x₁为0');await expect(page.locator('#prediction-summary')).toContainText('提交前未看演算且首答正确3/3');
  await page.locator('#prediction-finish').press('Enter');await expect(page.locator('#prediction-save')).toContainText('本机主题标记已记录');expect(JSON.parse(await stored(page))).toEqual({'neuron-forward-pass':true});
  await page.locator('#prediction-z').fill('0.01');await expect(page.locator('#prediction-finish')).toBeDisabled();await expect(page.locator('#prediction-summary')).toContainText('当前核对正确2/3');expect(JSON.parse(await stored(page))).toEqual({'neuron-forward-pass':true});
});

test('神经元预测正常操作：刷新当前归零，历史标记单列',async({page})=>{
  await open(page);await completeNeuronPredictions(page);await page.locator('#prediction-finish').press('Enter');const raw=await stored(page);await page.reload();
  await expect(page.locator('#prediction-summary')).toContainText('当前核对正确0/3');await expect(page.locator('#prediction-summary')).toContainText('首答正确0/3');await expect(page.locator('#prediction-save')).toContainText('历史主题标记');expect(await stored(page)).toBe(raw);
  await expect(page.locator('#prediction-z')).toHaveValue('');await page.getByRole('link',{name:'← 返回大学人工智能'}).press('Enter');await expect(page.locator('#stage-progress')).toContainText('1/1');
});

test('神经元预测正常操作：键盘完成字段选择和检查',async({page})=>{
  await open(page);const z=page.locator('#prediction-z');await z.focus();await z.press('0');await z.press('.');await z.press('7');await z.press('Tab');
  await expect(z).toHaveValue('0.7');await expect(page.locator('#prediction-relation-lt')).toBeFocused();await page.locator('#prediction-relation-lt').press('Space');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await expect(page.locator('#prediction-relation-gt')).toBeChecked();await page.keyboard.press('Tab');
  await expect(page.locator('#prediction-effect-dec')).toBeFocused();await page.keyboard.press('Space');await expect(page.locator('#prediction-effect-dec')).toBeChecked();await page.keyboard.press('Tab');await expect(page.locator('#prediction-check')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('#prediction-summary')).toContainText('当前核对正确1/3');
});

test('神经元预测正常操作：切题和计算器重置保留首答草稿',async({page})=>{
  await open(page);await answerNeuronQuestion(page,answers[0]);const first=await page.locator('#prediction-first').innerText();await page.locator('#calculate-button').press('Enter');await expect(page.locator('#prediction-first')).toHaveText(first);
  await page.locator('#prediction-z').fill('0.71');await page.locator('[data-prediction="p2"]').press('Enter');await page.locator('#prediction-z').fill('-0.3');await page.locator('#reset-button').press('Enter');await expect(page.locator('#prediction-z')).toHaveValue('-0.3');
  await page.locator('[data-prediction="p1"]').press('Enter');await expect(page.locator('#prediction-z')).toHaveValue('0.71');await expect(page.locator('#prediction-first')).toHaveText(first);await expect(page.locator('#prediction-feedback')).toContainText('尚未核对');
});

test('神经元预测正常操作：四宽度字段反馈与44像素操作',async({page})=>{
  for(const width of[320,375,768,1280]){
    await page.setViewportSize({width,height:900});await open(page);await answerNeuronQuestion(page,{...answers[0],z:'-6.00'});
    const g=await page.evaluate(()=>({root:document.documentElement.scrollWidth,viewport:innerWidth,controls:[...document.querySelectorAll('#prediction-z,#prediction-form .prediction-option,#prediction-form button,[data-prediction]')].map(el=>({height:el.getBoundingClientRect().height,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right}))}));expect(g.root).toBe(g.viewport);for(const c of g.controls){expect(c.height).toBeGreaterThanOrEqual(44);expect(c.left).toBeGreaterThanOrEqual(0);expect(c.right).toBeLessThanOrEqual(width);}await expect(page.locator('#prediction-first')).toContainText('z=-6.00');
  }
});

test('神经元预测本地诊断：拒写可重试，损坏记录不覆盖',async({page})=>{
  await page.addInitScript(()=>{let blocked=true;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(blocked&&k==='kv-ai-uni-progress')throw Error('storage denied');return original.call(this,k,v);};window.__resumeNeuronSave=()=>{blocked=false;};});
  await open(page);await completeNeuronPredictions(page);await page.locator('#prediction-finish').press('Enter');await expect(page.locator('#prediction-save')).toContainText('尚未保存');expect(await stored(page)).toBeNull();const first=await page.locator('#prediction-first').innerText();await page.evaluate(()=>window.__resumeNeuronSave());await page.locator('#prediction-finish').press('Enter');await expect(page.locator('#prediction-save')).toContainText('本机主题标记已记录');await expect(page.locator('#prediction-first')).toHaveText(first);
  await page.evaluate(()=>localStorage.setItem('kv-ai-uni-progress','{broken'));await page.reload();await completeNeuronPredictions(page);await page.locator('#prediction-finish').press('Enter');await expect(page.locator('#prediction-save')).toContainText('尚未保存');expect(await stored(page)).toBe('{broken');
});

test('神经元预测本地诊断：模块等待和失败不会误启用练习',async({page})=>{
  let release;const gate=new Promise(resolve=>{release=resolve;});await page.route('**/neuron-prediction-model.js',async route=>{await gate;await route.continue();});await page.goto(url,{waitUntil:'commit'});
  await expect(page.locator('#prediction-check')).toBeDisabled();await expect(page.locator('#calculate-button')).toBeDisabled();release();await page.waitForLoadState('load');await expect(page.locator('#prediction-check')).toBeEnabled();
  await page.unroute('**/neuron-prediction-model.js');await page.route('**/neuron-prediction-model.js',route=>route.abort());await page.reload();await expect(page.locator('#prediction-check')).toBeDisabled();await expect(page.locator('#calculate-button')).toBeEnabled();await expect(page.locator('#prediction-feedback')).toContainText('练习暂未准备好');await page.locator('#calculate-button').press('Enter');await expect(page.locator('#z-output')).toHaveText('0.80');expect(await stored(page)).toBeNull();
});
