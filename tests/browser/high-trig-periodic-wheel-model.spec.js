const {test,expect}=require('@playwright/test');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/trigfunc.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/trigfunc.html';
const answers={bottom:{family:'cos',A:'-12',D:'15',k:String(1/24),q:'0',prediction:String(15-12*Math.cos(7*Math.PI/24)),assumption:'uniform'},right:{family:'sin',A:'8',D:'10',k:'.05',q:'0',prediction:String(10+8*Math.sin(9*Math.PI/20)),assumption:'uniform'},slanted:{family:'sin',A:'10',D:'13',k:String(-1/30),q:String(1/6),prediction:String(13+10*Math.sin(Math.PI/6-11*Math.PI/30)),assumption:'uniform'}};
async function open(page,url=topic){await page.goto(url);await page.getByRole('button',{name:'📈 图像变换',exact:true}).click();await expect(page.locator('#wheel-result')).toBeHidden();}
async function fill(page,values){for(const [key,value]of Object.entries(values)){const field=page.locator('#wheel-'+key);if(['family','assumption'].includes(key))await field.selectOption(value);else await field.fill(value);}}
async function submit(page){await page.getByRole('button',{name:'核对周期模型',exact:true}).click();}
test('三种情境自主建模、表外预测与轮缘高度图线一致',async({page})=>{
 await open(page);
 for(const [id,values]of Object.entries(answers)){
  await page.locator('#wheel-scenario').selectOption(id);await expect(page.locator('#wheel-samples tr')).toHaveCount(5);await fill(page,values);await submit(page);await expect(page.locator('#wheel-feedback')).toHaveClass(/correct/);await expect(page.locator('#wheel-result')).toBeVisible();
  await page.locator('#wheel-time').fill(id==='bottom'?'24':id==='right'?'10':'0');
  const expected=id==='bottom'?27:id==='right'?18:18;
  await expect(page.locator('#wheel-readout')).toContainText(`高度 h=${expected} m`);
  expect(await page.locator('#wheel-position-layer [data-seat]').getAttribute('cy')).toBe(String(300-8*expected));
  await expect(page.locator('#wheel-graph')).toHaveAttribute('aria-label',new RegExp(`高度 ${expected} 米`));
 }
});
test('错误周期和假设、等价形式、状态清除与输入边界',async({page})=>{
 await open(page);await fill(page,{...answers.bottom,k:String(5/24)});await submit(page);await expect(page.locator('#wheel-feedback')).toContainText('周期');await expect(page.locator('#wheel-result')).toBeHidden();
 await fill(page,{k:String(1/24),assumption:'stops'});await submit(page);await expect(page.locator('#wheel-feedback')).toContainText('停转');
 await fill(page,{family:'sin',A:'12',q:'-.5',assumption:'uniform'});await submit(page);await expect(page.locator('#wheel-feedback')).toHaveClass(/correct/);
 await fill(page,{A:'0'});await expect(page.locator('#wheel-result')).toBeHidden();await submit(page);await expect(page.locator('#wheel-feedback')).toContainText('A≠0');
 await fill(page,{A:''});await submit(page);await expect(page.locator('#wheel-feedback')).toContainText('填写');
 await page.getByRole('button',{name:'重置周期建模',exact:true}).click();await expect(page.locator('#wheel-A')).toHaveValue('');await expect(page.locator('#wheel-feedback')).toBeHidden();
 await fill(page,answers.bottom);await submit(page);await page.locator('#wheel-scenario').selectOption('right');await expect(page.locator('#wheel-result')).toBeHidden();await expect(page.locator('#wheel-A')).toHaveValue('');
});
test('320px 键盘提交、时间选择与局部图滚动',async({page})=>{
 await page.setViewportSize({width:320,height:740});await open(page);await fill(page,answers.bottom);await page.locator('#wheel-prediction').focus();await page.keyboard.press('Enter');await expect(page.locator('#wheel-feedback')).toHaveClass(/correct/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('#wheel-time').focus();const before=await page.locator('#wheel-time').inputValue();await page.keyboard.press('ArrowRight');expect(await page.locator('#wheel-time').inputValue()).not.toBe(before);
 const graph=page.getByRole('region',{name:'高度时间曲线，窄屏可横向滚动'});await graph.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>graph.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);
 await page.locator('#wheel-readout').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/kv-wheel-${test.info().project.name}.png`});
});
test('文件直开和发布子路径',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();try{for(const url of [pathToFileURL(resolve(__dirname,'../../math/high/trigfunc.html')).href,new URL('math/high/trigfunc.html',server.base).href]){await open(page,url);await fill(page,answers.bottom);await submit(page);await expect(page.locator('#wheel-feedback')).toHaveClass(/correct/);}}finally{await server.close();}
});
