const {test,expect}=require('@playwright/test');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/trigfunc.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/trigfunc.html';
async function open(page,url=topic){await page.goto(url);await expect(page.locator('#angle-lab-motion')).toContainText('1 个完整圈');}
async function set(page,value,unit='deg',radius='2'){await page.locator('#angle-lab-unit').selectOption(unit);await page.locator('#angle-lab-value').fill(value);await page.locator('#angle-lab-radius').fill(radius);}
async function answer(page,value,reason='same'){await page.locator('#angle-lab-answer').fill(value);await page.locator('#angle-lab-reason').selectOption(reason);await page.getByRole('button',{name:'核对换算与理由',exact:true}).click();}
test('完整负多圈、弧度互化和累计长度不被终边代表角替代',async({page})=>{
 await open(page);await set(page,'-450');await answer(page,String(1.5*Math.PI));await expect(page.locator('#angle-lab-feedback')).toHaveClass(/wrong/);await expect(page.locator('#angle-lab-result')).toBeHidden();
 await answer(page,String(-2.5*Math.PI));await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);await expect(page.locator('#angle-lab-result')).toContainText('270°');await expect(page.locator('#angle-lab-motion')).toContainText('顺时针');
 await expect(page.locator('#angle-lab-result')).toContainText('15.707963 cm');
 const arcs=await page.locator('#angle-lab-layer path[data-arc]').evaluateAll(es=>es.map(e=>e.getAttribute('d')));expect(arcs.every(d=>d.includes('0 0 1'))).toBe(true);
 await set(page,'2.5','pi');await answer(page,'90');await expect(page.locator('#angle-lab-feedback')).toHaveClass(/wrong/);await answer(page,'450');await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);
 await set(page,'1','rad');await answer(page,String(180/Math.PI));await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);
});
test('双半径比例、零角整圈、错误理由和无效输入清除',async({page})=>{
 await open(page);
 for(const [value,answerValue,turns]of [['0','0','0'],['-720',String(-4*Math.PI),'2'],['1080',String(6*Math.PI),'3']]){
  await set(page,value,'deg','3');await expect(page.locator('#angle-lab-motion')).toContainText(`${turns} 个完整圈`);await expect(page.locator('#angle-lab-layer path[data-arc]')).toHaveCount(0);await answer(page,answerValue);await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);
  expect(await page.locator('#angle-lab-layer circle').evaluateAll(es=>es.map(e=>+e.getAttribute('r')))).toEqual([60,120]);
 }
 await set(page,'180');await answer(page,String(Math.PI),'double');await expect(page.locator('#angle-lab-feedback')).toContainText('比值保持不变');
 for(const value of ['','1081']){await page.locator('#angle-lab-value').fill(value);await expect(page.locator('#angle-lab-svg')).toBeHidden();await expect(page.locator('#angle-lab-result')).toBeHidden();}
 await set(page,'90','deg','0');await page.getByRole('button',{name:'核对换算与理由',exact:true}).click();await expect(page.locator('#angle-lab-feedback')).toContainText('1—3');
 await page.getByRole('button',{name:'重置弧度实验',exact:true}).click();await expect(page.locator('#angle-lab-value')).toHaveValue('450');await expect(page.locator('#angle-lab-result')).toBeHidden();
});
test('320px 键盘和原有周期入口',async({page})=>{
 await page.setViewportSize({width:320,height:740});await open(page);await set(page,'90');await page.locator('#angle-lab-answer').fill(String(Math.PI/2));await page.locator('#angle-lab-reason').selectOption('same');await page.locator('#angle-lab-answer').focus();await page.keyboard.press('Enter');await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const region=page.getByRole('region',{name:'有向转角图，窄屏可横向滚动'});await region.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>region.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);
 await page.locator('#angle-lab-feedback').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/kv-angle-radian-${test.info().project.name}.png`});
 await page.getByRole('button',{name:'📊 函数性质',exact:true}).click();await expect(page.locator('#period-function')).toBeVisible();
});
test('文件直开和发布子路径',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();try{for(const url of [pathToFileURL(resolve(__dirname,'../../math/high/trigfunc.html')).href,new URL('math/high/trigfunc.html',server.base).href]){await open(page,url);await set(page,'-1','pi');await answer(page,'-180');await expect(page.locator('#angle-lab-feedback')).toHaveClass(/correct/);}}finally{await server.close();}
});
