const {test,expect}=require('@playwright/test');
const base=process.env.KV_PUBLISHED_BASE_URL,url=()=>base?base+'chemistry/middle/06-equation.html':'/chemistry/middle/06-equation.html',key='kv-chemistry-middle-progress';
async function open(page){await page.goto(url());await page.waitForLoadState('domcontentloaded');await page.locator('.tab').nth(2).press('Enter');await expect(page.locator('#calcSolve')).toBeEnabled();}
async function solve(page,value){await page.getByLabel('已知质量（g）',{exact:true}).fill(value);await page.getByRole('button',{name:'计算',exact:true}).press('Enter');}
const saved=page=>page.evaluate(k=>localStorage.getItem(k),key);
test('质量示例正常操作：相对质量与权重分开且自动给出18克',async({page})=>{
 await open(page);const rows=page.locator('#calcRatioRows tr');expect(await rows.nth(0).innerText()).toMatch(/H₂\s+2\s+2\s+4/);expect(await rows.nth(2).innerText()).toMatch(/H₂O\s+2\s+18\s+36/);
 await expect(page.locator('#calcCondition')).toContainText('足量氧气');await expect(page.locator('#calcQuestion')).toContainText('H₂O');await solve(page,'2');await expect(page.locator('#calcSteps')).toContainText('18.00 g');await expect(page.locator('#calcScore')).toContainText('已展示1次演算');await expect(page.locator('#sec2')).not.toContainText('正确率');expect(await saved(page)).toBeNull();
});
test('质量示例正常操作：五个给定反应默认问题与计算一致',async({page})=>{
 await open(page);const cases=[['2','18.00 g','H₂O'],['100','56.00 g','CaO'],['56','64.00 g','Cu'],['24','40.00 g','MgO'],['65','2.00 g','H₂']];
 for(const[i,[mass,result,unknown]]of cases.entries()){
  await page.getByLabel('选择反应示例',{exact:true}).selectOption(String(i));await expect(page.getByLabel('已知质量（g）',{exact:true})).toHaveValue('');await expect(page.locator('#calcQuestion')).toContainText('求'+unknown+'的质量');await solve(page,mass);await expect(page.locator('#calcSteps')).toContainText(result);await expect(page.locator('#calcScore')).toContainText('已展示'+(i+1)+'次演算');
 }
 await expect(page.locator('#calcCondition')).toContainText('稀硫酸');expect(await saved(page)).toBeNull();
});
test('质量示例正常操作：完整正数输入和范围错误可直接订正',async({page})=>{
 await open(page);for(const value of['','0','-1','2g','NaN','Infinity','1e309','1e-400']){
  await solve(page,value);await expect(page.locator('#calcSteps')).not.toContainText('步骤4');await expect(page.locator('#calcSteps')).not.toContainText('Infinity');await expect(page.locator('#calcScore')).toContainText('已展示0次演算');await expect(page.getByLabel('已知质量（g）',{exact:true})).toHaveValue(value);
 }
 await solve(page,'2e0');await expect(page.locator('#calcSteps')).toContainText('18.00 g');await expect(page.locator('#calcScore')).toContainText('已展示1次演算');
});
test('质量示例正常操作：小量不归零而超范围不计演算',async({page})=>{
 await open(page);await solve(page,'0.000001');await expect(page.locator('#calcSteps')).toContainText('9.00e-6 g');await expect(page.locator('#calcSteps')).not.toContainText('0.00 g');
 await solve(page,'1e308');await expect(page.locator('#calcSteps')).toContainText('超出本页可计算范围');await expect(page.locator('#calcScore')).toContainText('已展示1次演算');
 await page.getByLabel('已知物质',{exact:true}).selectOption('2');await page.getByLabel('求解物质',{exact:true}).selectOption('0');await solve(page,'1e308');await expect(page.locator('#calcSteps')).toContainText('1.11e+307 g');await expect(page.locator('#calcScore')).toContainText('已展示2次演算');
});
test('质量示例正常操作：编辑清旧结果、重复只计演算并可清空',async({page})=>{
 await open(page);await solve(page,'2');await page.getByRole('button',{name:'计算',exact:true}).press('Enter');await expect(page.locator('#calcScore')).toContainText('已展示2次演算');
 await page.getByLabel('已知质量（g）',{exact:true}).fill('3');await expect(page.locator('#calcSteps')).toBeEmpty();await page.getByLabel('求解物质',{exact:true}).selectOption('0');await expect(page.locator('#calcQuestion')).toContainText('两种不同物质');await page.getByRole('button',{name:'计算',exact:true}).press('Enter');await expect(page.locator('#calcSteps')).toContainText('两种不同物质');await expect(page.locator('#calcScore')).toContainText('已展示2次演算');
 await page.getByLabel('求解物质',{exact:true}).selectOption('2');await page.getByRole('button',{name:'清空本次演算',exact:true}).press('Enter');await expect(page.getByLabel('已知质量（g）',{exact:true})).toHaveValue('');await expect(page.locator('#calcSteps')).toBeEmpty();await expect(page.locator('#calcScore')).toContainText('已展示0次演算');expect(await saved(page)).toBeNull();
});
test('质量示例正常操作：配平与历史记录不由演算改变',async({page})=>{
 await open(page);await solve(page,'2');expect(await saved(page)).toBeNull();await page.locator('.tab').nth(1).press('Enter');
 for(const[i,values]of [[2,1,2],[3,2,1],[2,1,1,1]].entries()){if(i)await page.getByRole('button',{name:'→ 下一题',exact:true}).press('Enter');for(const[j,v]of values.entries())await page.locator('#ci'+j).fill(String(v));await page.getByRole('button',{name:'✓ 检查',exact:true}).press('Enter');}
 const record=await saved(page);expect(JSON.parse(record)['06-equation']).toBeGreaterThan(0);await page.locator('.tab').nth(2).press('Enter');await solve(page,'2');await page.getByRole('button',{name:'清空本次演算',exact:true}).press('Enter');expect(await saved(page)).toBe(record);await page.reload();await page.locator('.tab').nth(1).press('Enter');await expect(page.locator('#balanceScore')).toHaveText('0/8');expect(await saved(page)).toBe(record);
});
test('质量示例正常操作：四宽标签、键盘和完整表格',async({page})=>{
 await open(page);for(const width of[320,375,768,1280]){
  await page.setViewportSize({width,height:800});for(const label of['选择反应示例','已知物质','已知质量（g）','求解物质']){const control=page.getByLabel(label,{exact:true});await control.focus();await expect(control).toBeFocused();expect(await control.evaluate(e=>e.labels.length)).toBe(1);}
  for(const reaction of['0','1','2','3','4']){await page.getByLabel('选择反应示例',{exact:true}).selectOption(reaction);const lines=await page.locator('#calcRatioRows td').evaluateAll(cells=>cells.map(cell=>{const range=document.createRange();range.selectNodeContents(cell);return range.getClientRects().length;}));expect(lines.every(n=>n===1)).toBe(true);}
  await page.getByLabel('选择反应示例',{exact:true}).selectOption('0');
  await solve(page,'2');const g=await page.evaluate(()=>({width:innerWidth,root:document.documentElement.scrollWidth,table:{client:document.querySelector('.calc-ratio-table').clientWidth,scroll:document.querySelector('.calc-ratio-table').scrollWidth},controls:[...document.querySelectorAll('#sec2 select,#sec2 input,#sec2 button')].map(e=>{const r=e.getBoundingClientRect();return{height:r.height,left:r.left,right:r.right};})}));expect(g.width).toBe(width);expect(g.root).toBe(width);expect(g.table.scroll).toBeLessThanOrEqual(g.table.client+1);expect(g.controls.every(e=>e.height>=44&&e.left>=0&&e.right<=width)).toBe(true);
 }
});
test('质量示例本地诊断：模型就绪前模式和计算控件禁用',async({page})=>{
 let release;const gate=new Promise(resolve=>{release=resolve;});await page.route('**/equation-mass-examples.js',async route=>{await gate;await route.continue();});await page.goto(url(),{waitUntil:'commit'});await page.locator('#calcSolve').waitFor({state:'attached'});
 try{for(const selector of['#calcSolve','#calcReset','#calcRxn','#calcKnownVal','.tabs .tab']){const controls=page.locator(selector);await expect(controls).toHaveCount(selector==='.tabs .tab'?3:1);for(let i=0;i<await controls.count();i++)await expect(controls.nth(i)).toBeDisabled();}}finally{release();}
 await page.waitForLoadState('domcontentloaded');await page.locator('.tab').nth(2).press('Enter');await solve(page,'2');await expect(page.locator('#calcSteps')).toContainText('18.00 g');
});
