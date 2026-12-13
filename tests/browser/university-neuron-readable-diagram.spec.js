const {test,expect}=require('@playwright/test');
const {completeNeuronPredictions}=require('./helpers/neuron-prediction');
const base=process.env.KV_PUBLISHED_BASE_URL||'';
const target=base+'ai/uni/neuron-forward-pass.html';
const ids=['input-x1','weight-w1','input-x2','weight-w2','bias-b'];

async function open(page){
  await page.goto(target);
  await expect(page.locator('#neuron-description')).toContainText('当前结果尚未计算');
}
async function calculate(page,z,a){
  await page.locator('#calculate-button').press('Enter');
  await expect(page.locator('#diagram-z')).toHaveText('z='+z);
  await expect(page.locator('#diagram-y')).toHaveText('y='+a);
  await expect(page.locator('#z-output')).toHaveText(z);
  await expect(page.locator('#activation-output')).toHaveText(a);
  await expect(page.locator('#neuron-description')).toContainText(`加权和z=${z}，sigmoid输出y=${a}`);
}
async function clear(page){
  await expect(page.locator('#diagram-z')).toHaveText('z=—');
  await expect(page.locator('#diagram-y')).toHaveText('y=—');
  await expect(page.locator('#z-output')).toHaveText('—');
  await expect(page.locator('#activation-output')).toHaveText('—');
  await expect(page.locator('#neuron-description')).toContainText('当前结果尚未计算');
}

test('神经元图正常操作：五参数和当前结果明确对应',async({page})=>{
  await open(page);await clear(page);await calculate(page,'0.80','0.6900');
  const labels=['diagram-x1','diagram-w1','diagram-x2','diagram-w2','diagram-b'];
  for(const [i,id]of ids.entries()){
    await page.locator('#'+id).focus();await page.locator('#'+id).press(id==='input-x1'?'ArrowLeft':'ArrowRight');
    const value=Number(await page.locator('#'+id).inputValue()).toFixed(1);
    await expect(page.locator('#'+labels[i])).toContainText('='+value);await clear(page);
  }
  await expect(page.locator('#neuron-description')).toContainText('不实施训练');
});

test('神经元图正常操作：负端正端与零的图值公式一致',async({page})=>{
  await open(page);
  for(const id of['input-x1','input-x2'])await page.locator('#'+id).press('End');
  for(const id of['weight-w1','weight-w2','bias-b'])await page.locator('#'+id).press('Home');
  await calculate(page,'-6.00','0.0025');await expect(page.locator('#diagram-b')).toHaveText('b=-2.0');
  for(const id of['weight-w1','weight-w2','bias-b'])await page.locator('#'+id).press('End');
  await calculate(page,'6.00','0.9975');
  for(const id of['weight-w1','weight-w2','bias-b']){await page.locator('#'+id).press('Home');for(let n=0;n<20;n++)await page.locator('#'+id).press('ArrowRight');}
  await calculate(page,'0.00','0.5000');
});

test('神经元图正常操作：四宽度数字可读且图内不截断',async({page})=>{
  for(const width of[320,375,768,1280]){
    await page.setViewportSize({width,height:900});await open(page);
    for(const id of['weight-w1','weight-w2','bias-b'])await page.locator('#'+id).press('Home');
    await page.locator('#calculate-button').press('Enter');
    const g=await page.locator('#neuron-diagram').evaluate(svg=>{
      const r=svg.getBoundingClientRect(),v=svg.viewBox.baseVal;
      return{root:document.documentElement.scrollWidth,viewport:innerWidth,text:[...svg.querySelectorAll('text')].map(el=>{
        const b=el.getBBox();return{label:el.textContent,font:Number(getComputedStyle(el).fontSize.replace('px',''))*r.width/v.width,left:b.x,right:b.x+b.width,top:b.y,bottom:b.y+b.height};
      }),viewBox:{width:v.width,height:v.height}};
    });
    expect(g.root).toBe(g.viewport);
    for(const text of g.text){expect(text.font,text.label).toBeGreaterThanOrEqual(12);expect(text.left,text.label).toBeGreaterThanOrEqual(0);expect(text.right,text.label).toBeLessThanOrEqual(g.viewBox.width);expect(text.top,text.label).toBeGreaterThanOrEqual(0);expect(text.bottom,text.label).toBeLessThanOrEqual(g.viewBox.height);}
  }
});

test('神经元图正常操作：重置刷新保留历史并清图值',async({page})=>{
  await open(page);await completeNeuronPredictions(page);await page.locator('#prediction-finish').press('Enter');await calculate(page,'0.80','0.6900');
  const stored=await page.evaluate(()=>localStorage.getItem('kv-ai-uni-progress'));
  expect(JSON.parse(stored)).toEqual({'neuron-forward-pass':true});
  await page.locator('#bias-b').press('Home');await clear(page);
  await page.locator('#reset-button').press('Enter');await clear(page);await expect(page.locator('#diagram-b')).toHaveText('b=0.2');
  await page.reload();await clear(page);
  expect(await page.evaluate(()=>localStorage.getItem('kv-ai-uni-progress'))).toBe(stored);
  await expect(page.locator('#progress-status')).toContainText('历史主题标记');
});
