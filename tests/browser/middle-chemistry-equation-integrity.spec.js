const {test,expect}=require('@playwright/test');
const base=process.env.KV_PUBLISHED_BASE_URL;
const url=()=>base?base+'chemistry/middle/06-equation.html':'/chemistry/middle/06-equation.html';
const key='kv-chemistry-middle-progress';
const answers=[[2,1,2],[3,2,1],[2,1,1,1],[2,2,1],[1,3,2,3],[2,3,4,3],[2,6,2,3],[2,1,1,1]];
async function open(page){await page.goto(url());await page.waitForLoadState('domcontentloaded');await expect(page.locator('#balanceProblem')).not.toBeEmpty();await page.locator('.tab').nth(1).press('Enter');}
async function check(page,values){for(const[i,v]of values.entries())await page.locator('#ci'+i).fill(String(v));await page.getByRole('button',{name:'✓ 检查',exact:true}).press('Enter');}
const saved=page=>page.evaluate(k=>localStorage.getItem(k),key);
async function firstThree(page){for(let i=0;i<3;i++){if(i)await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');await check(page,answers[i]);}}

test('配平正常操作：三组小数均拒绝且不记录完成',async({page})=>{
 await open(page);for(const[i,values]of [['2.9','1.9','2.9'],['3.9','2.9','1.9'],['2.9','1.9','1.9','1.9']].entries()){
  if(i)await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');await check(page,values);
  await expect(page.locator('#balanceResult')).toContainText('不写小数');await expect(page.locator('#balanceScore')).toHaveText('0/8');
  expect(await page.locator('#coeffInputs input').evaluateAll(es=>es.map(e=>e.value))).toEqual(values);expect(await saved(page)).toBeNull();
 }
});
test('配平正常操作：无效格式范围、非最简比例和错误原子数可订正',async({page})=>{
 await open(page);for(const[v,message]of [['','请填写'],['0','范围'],['-2','不写小数'],['2e0','不写小数'],['21','范围'],['2g','不写小数']]){
  await check(page,[v,'1','2']);await expect(page.locator('#balanceResult')).toContainText(message);await expect(page.locator('#balanceScore')).toHaveText('0/8');
 }
 await check(page,[4,2,4]);await expect(page.locator('#balanceResult')).toContainText('全部系数同时约简');
 await check(page,[2,2,2]);await expect(page.locator('#balanceResult')).toContainText('原子数尚不相等');
 await check(page,answers[0]);await expect(page.locator('#balanceScore')).toHaveText('1/8');
 await page.getByRole('button',{name:'✓ 检查',exact:true}).press('Enter');await expect(page.locator('#balanceResult')).toContainText('不重复计数');
 await expect(page.locator('#balanceScore')).toHaveText('1/8');expect(await saved(page)).toBeNull();
});
test('配平正常操作：三个不同题目才保存，刷新保留历史并清本次计数',async({page})=>{
 await open(page);await check(page,answers[0]);await check(page,answers[0]);await check(page,answers[0]);expect(await saved(page)).toBeNull();
 await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');await check(page,answers[1]);expect(await saved(page)).toBeNull();
 await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');await check(page,answers[2]);
 const record=await saved(page);expect(Object.keys(JSON.parse(record))).toEqual(['06-equation']);expect(Number.isInteger(JSON.parse(record)['06-equation'])).toBe(true);
 await expect(page.locator('#balanceCompletion')).toContainText('已保存到本机');await page.locator('.tab').nth(2).press('Enter');await page.locator('.tab').nth(1).press('Space');await expect(page.locator('#balanceScore')).toHaveText('3/8');
 await check(page,['2.9','1.9','1.9','1.9']);await expect(page.locator('#balanceResult')).toContainText('不写小数');expect(await saved(page)).toBe(record);
 await page.reload();await page.locator('.tab').nth(1).press('Enter');await expect(page.locator('#balanceScore')).toHaveText('0/8');await expect(page.locator('#balanceCompletion')).toContainText('历史主题记录');expect(await saved(page)).toBe(record);
 await page.locator('.kv-nav a[href="index.html"]').press('Enter');await expect(page.locator('a[href="06-equation.html"] .progress-badge')).toHaveCount(1);
});
test('配平正常操作：八题标签、焦点和不同题计数可用键盘完成',async({page})=>{
 await open(page);for(const[i,values]of answers.entries()){
  if(i)await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');
  const inputs=page.locator('#coeffInputs input');for(let j=0;j<values.length;j++){await expect(inputs.nth(j)).toHaveAccessibleName(/^(反应物|生成物) .+ 的系数$/);expect(await inputs.nth(j).evaluate(e=>e.labels.length)).toBe(1);}
  await inputs.first().focus();await expect(inputs.first()).toBeFocused();await check(page,values);await expect(page.locator('#balanceScore')).toHaveText((i+1)+'/8');
 }
 expect(await page.locator('.kv-nav').evaluate(e=>getComputedStyle(e).position)).toBe('static');
 const g=await page.evaluate(()=>({width:innerWidth,root:document.documentElement.scrollWidth,inputs:[...document.querySelectorAll('#coeffInputs input')].map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height}))}));expect(g.root).toBe(g.width);expect(g.inputs.every(e=>e.width>=44&&e.height>=44)).toBe(true);
});
test('配平本地诊断：写入失败保持未保存并可重试',async({page})=>{
 await page.addInitScript(k=>{window.allowEquationWrite=false;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(name,value){if(name===k&&!window.allowEquationWrite)throw new DOMException('blocked','QuotaExceededError');return original.call(this,name,value);};},key);
 await open(page);await firstThree(page);expect(await saved(page)).toBeNull();await expect(page.locator('#balanceCompletion')).toContainText('尚未保存');await expect(page.locator('#balanceSave')).toBeVisible();
 await page.evaluate(()=>{window.allowEquationWrite=true;});await page.getByRole('button',{name:'重试保存本次记录',exact:true}).press('Enter');await expect(page.locator('#balanceCompletion')).toContainText('已保存到本机');expect(JSON.parse(await saved(page))['06-equation']).toBeGreaterThan(0);await expect(page.locator('#balanceSave')).toBeHidden();
});
test('配平本地诊断：损坏旧数据保留且不声称写入成功',async({page})=>{
 await page.addInitScript(k=>localStorage.setItem(k,'broken-history'),key);await open(page);await firstThree(page);expect(await saved(page)).toBe('broken-history');await expect(page.locator('#balanceCompletion')).toContainText('尚未保存');await expect(page.locator('#balanceSave')).toBeVisible();
});
test('配平本地诊断：模型初始化前按钮禁用',async({page})=>{
 let release;const gate=new Promise(resolve=>{release=resolve;});await page.route('**/equation-coefficients.js',async route=>{await gate;await route.continue();});
 await page.goto(url(),{waitUntil:'commit'});try{await expect(page.locator('[onclick="checkBalance()"]')).toBeDisabled();expect(await saved(page)).toBeNull();}finally{release();}
 await page.waitForLoadState('domcontentloaded');await page.locator('.tab').nth(1).press('Enter');await expect(page.getByRole('button',{name:'✓ 检查',exact:true})).toBeEnabled();await check(page,answers[0]);await expect(page.locator('#balanceScore')).toHaveText('1/8');
});
test('配平本地诊断：存储读取被阻止时仍可练习并提示未保存',async({page})=>{
 await page.addInitScript(k=>{const original=Storage.prototype.getItem;Storage.prototype.getItem=function(name){if(name===k)throw new DOMException('blocked','SecurityError');return original.call(this,name);};},key);
 await open(page);await firstThree(page);await expect(page.locator('#balanceScore')).toHaveText('3/8');await expect(page.locator('#balanceCompletion')).toContainText('尚未保存');await expect(page.locator('#balanceSave')).toBeVisible();
});
