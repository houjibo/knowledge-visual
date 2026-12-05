const {test,expect}=require('@playwright/test');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/function.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/function.html';
async function open(page,url=topic){await page.goto(url);await page.getByRole('button',{name:'零点与二分法',exact:true}).click();}
async function interval(page,id,a,b,epsilon,kind){await page.locator('#bisect-family').selectOption(id);for(const [key,value]of Object.entries({a,b,epsilon}))await page.locator('#bisect-'+key).fill(value);await page.locator('#bisect-condition').selectOption(kind);await page.locator('#bisect-check-interval').click();}
async function flow(page){
 const ids=['domain','endpoint','bracket','midpoint','zero','precision','halve'];
 for(const [i,id]of ids.entries())while((await page.locator('#bisect-flow-order li').evaluateAll(es=>es.map(e=>e.dataset.node))).indexOf(id)>i)await page.locator(`#bisect-flow-order button[data-node="${id}"][data-move="-1"]`).click();
 await page.locator('#bisect-bound').selectOption('half');await page.locator('#bisect-side').selectOption('left');await page.locator('#bisect-check-flow').click();await expect(page.locator('#bisect-flow-feedback')).toHaveClass(/correct/);await expect(page.locator('#bisect-flow-svg')).toBeVisible();
}
async function step(page,c,sign,action){await page.locator('#bisect-mid').fill(String(c));await page.locator('#bisect-sign').selectOption(sign);await page.locator('#bisect-action').selectOption(action);await page.locator('#bisect-step').click();}
test('构造流程并独立执行 √2，位置误差达标后返回',async({page})=>{
 await open(page);await page.locator('#bisect-start').click();await expect(page.locator('#bisect-step-feedback')).toContainText('须先');
 await interval(page,'sqrt2','1','2','.05','opposite');await flow(page);await page.locator('#bisect-start').click();
 await step(page,1.5,'positive','right');await expect(page.locator('#bisect-step-feedback')).toHaveClass(/wrong/);await expect(page.locator('#bisect-history tr')).toHaveCount(0);
 for(const [c,sign,action]of [[1.5,'positive','left'],[1.25,'negative','right'],[1.375,'negative','right'],[1.4375,'positive','left'],[1.40625,'negative','precision']]){await step(page,c,sign,action);await expect(page.locator('#bisect-step-feedback')).toHaveClass(/correct/);}
 await expect(page.locator('#bisect-history tr')).toHaveCount(5);await expect(page.locator('#bisect-current')).toContainText('1.40625');await expect(page.locator('#bisect-current')).toContainText('0.03125');expect(Math.abs(Math.SQRT2-1.40625)).toBeLessThan(.03125);
 await page.locator('#bisect-step').click();await expect(page.locator('#bisect-history tr')).toHaveCount(5);
});
test('连续性、同号和端点根，区间修改清除旧执行',async({page})=>{
 await open(page);await interval(page,'reciprocal','-1','1','.01','opposite');await expect(page.locator('#bisect-interval-feedback')).toHaveClass(/wrong/);await expect(page.locator('#bisect-interval-feedback')).toContainText('不连续');
 await page.locator('#bisect-condition').selectOption('discontinuous');await page.locator('#bisect-check-interval').click();await expect(page.locator('#bisect-interval-feedback')).toHaveClass(/correct/);await expect(page.locator('#bisect-graph-layer polyline')).toHaveCount(2);
 await interval(page,'square','-1','1','.01','same');await expect(page.locator('#bisect-interval-feedback')).toContainText('不能据此推出无根');
 await interval(page,'square','0','1','.01','endpoint');await expect(page.locator('#bisect-current')).toContainText('返回端点 0');await expect(page.locator('[data-endpoint-root]')).toHaveCount(1);
 await interval(page,'three','-2','2','.01','opposite');await flow(page);await page.locator('#bisect-start').click();await step(page,0,'zero','zero');await expect(page.locator('#bisect-current')).toContainText('返回 0');
 await page.locator('#bisect-a').fill('-1');await expect(page.locator('#bisect-history tr')).toHaveCount(0);await expect(page.locator('#bisect-graph-layer circle')).toHaveCount(0);
 await interval(page,'sqrt2','','2','.01','opposite');await expect(page.locator('#bisect-interval-feedback')).toHaveClass(/invalid/);
});
test('残差不是位置误差界，流程重排和精度边界有反馈',async({page})=>{
 await open(page);await page.locator('#bisect-bound').selectOption('half');await page.locator('#bisect-side').selectOption('left');await page.locator('#bisect-check-flow').click();await expect(page.locator('#bisect-flow-feedback')).toContainText('指定流程');
 await flow(page);await page.locator('#bisect-bound').selectOption('residual');await page.locator('#bisect-check-flow').click();await expect(page.locator('#bisect-flow-feedback')).toContainText('不能独立保证位置误差');
 await interval(page,'sqrt2','1','2','.5','opposite');await page.locator('#bisect-bound').selectOption('half');await page.locator('#bisect-check-flow').click();await page.locator('#bisect-start').click();await step(page,1.5,'positive','left');await expect(page.locator('#bisect-history tr')).toHaveCount(0);await step(page,1.5,'positive','precision');await expect(page.locator('#bisect-current')).toContainText('0.5');
 await page.locator('#bisect-reset').click();await expect(page.locator('#bisect-flow-result')).toBeHidden();await expect(page.locator('#bisect-history tr')).toHaveCount(0);
});
test('320px 键盘执行及图表局部滚动，原练习入口保留',async({page})=>{
 await page.setViewportSize({width:320,height:740});await open(page);await interval(page,'sqrt2','1','2','.5','opposite');const move=page.locator('#bisect-flow-order button[data-node="domain"][data-move="-1"]');await move.focus();await page.keyboard.press('Enter');await expect(move).toBeFocused();expect((await page.locator('#bisect-flow-order li').evaluateAll(es=>es.map(e=>e.dataset.node))).indexOf('domain')).toBe(1);await flow(page);await page.locator('#bisect-start').focus();await page.keyboard.press('Enter');await page.locator('#bisect-mid').fill('1.5');await page.locator('#bisect-sign').selectOption('positive');await page.locator('#bisect-action').selectOption('precision');await page.locator('#bisect-step').focus();await page.keyboard.press('Enter');await expect(page.locator('#bisect-step-feedback')).toHaveClass(/correct/);
 const panel=page.locator('#panel-bisect');expect(await panel.locator('input,select,textarea,button').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}))).toBe(true);
 const region=page.getByRole('region',{name:'二分程序框图，窄屏可滚动'});await region.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>region.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);
 await page.locator('#bisect-current').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/kv-bracket-${test.info().project.name}.png`});await page.getByRole('button',{name:'互动练习',exact:true}).click();await expect(page.locator('#quizArea')).toBeVisible();
});
test('文件直开和发布子路径保持流程构造与逐步执行',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();try{for(const url of [pathToFileURL(resolve(__dirname,'../../math/high/function.html')).href,new URL('math/high/function.html',server.base).href]){await open(page,url);await interval(page,'sqrt2','1','2','.5','opposite');await flow(page);await page.locator('#bisect-start').click();await step(page,1.5,'positive','precision');await expect(page.locator('#bisect-step-feedback')).toHaveClass(/correct/);}}finally{await server.close();}
});
