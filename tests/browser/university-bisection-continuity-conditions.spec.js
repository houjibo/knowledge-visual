const {test,expect}=require('@playwright/test');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/uni/numerical-methods.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/uni/numerical-methods.html';
async function open(page,url=topic){await page.clock.install();await page.goto(url);await expect(page.locator('.equation')).toContainText('= 0');await expect(page.locator('#bisect-conditions')).toContainText('在闭区间 [a,b] 上连续');}
async function reachQuestion(page){await page.locator('[data-mode="quiz"]').click();for(const [i,answer]of [1,0,1,1,1,1].entries()){await expect(page.locator('.quiz-q')).toContainText(`Q${i+1}.`);await page.locator('.quiz-opt').nth(answer).click();await page.getByRole('button',{name:'下一题'}).click();}await expect(page.locator('.quiz-q')).toContainText('仍不能保证');}
test('零点保证有连续性、至少一根和端点根条件及两类反例',async({page})=>{
 await open(page);await expect(page.locator('#bisect-conditions')).toContainText('至少有一个根，但不保证唯一');
 await expect(page.locator('#bisect-conditions')).toContainText('端点已经是根');await expect(page.locator('#bisect-conditions')).toContainText('f(x)=1/x');await expect(page.locator('#bisect-conditions')).toContainText('x=0 无定义');await expect(page.locator('#bisect-conditions')).toContainText('同号不等于无根');
});
test('保证条件题仅把同号非零判为正确，异号是保证而非反例',async({page})=>{
 await open(page);await reachQuestion(page);await expect(page.locator('.quiz-opt')).toHaveCount(4);
 await page.locator('.quiz-opt').filter({hasText:'f(a)<0 且 f(b)>0'}).click();await expect(page.locator('#fb')).toContainText('错误');await expect(page.locator('#fb')).toContainText('保证内部至少有一根');
 await expect(page.locator('.quiz-opt.correct')).toContainText('同号且均非零');
 await page.reload();await reachQuestion(page);await page.locator('.quiz-opt').filter({hasText:'同号且均非零'}).click();await expect(page.locator('#fb')).toContainText('正确');await expect(page.locator('#fb')).toContainText('也不能推出无根');
});
test('320px 条件文本、单步按钮键盘与迭代表',async({page})=>{
 await page.setViewportSize({width:320,height:740});await open(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'单步',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.locator('.iter-table tbody tr')).toHaveCount(1);
 await page.locator('#bisect-conditions').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/kv-bisection-after-${test.info().project.name}.png`});
 for(const [mode,title]of [['newton','牛顿迭代法'],['integrate','数值积分'],['bisect','二分法']]){await page.locator(`[data-mode="${mode}"]`).click();await expect(page.locator('#panel h3')).toContainText(title);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
test('文件直开和发布子路径均有修正条件及题目',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();try{for(const url of [pathToFileURL(resolve(__dirname,'../../math/uni/numerical-methods.html')).href,new URL('math/uni/numerical-methods.html',server.base).href]){await page.goto(url);await expect(page.locator('#bisect-conditions')).toContainText('不能省略连续性条件');}}finally{await server.close();}
});
