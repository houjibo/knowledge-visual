const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/discrete-math.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/uni/discrete-math.html';
async function open(page,url=topic){await page.goto(url);await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();}
async function load(page,key){await page.locator('#eulerExample').selectOption(key);await page.locator('#eulerLoad').click();}
async function find(page){await page.locator('#eulerFind').click();}
async function count(page){return Number((await page.locator('#eulerProgress').textContent()).match(/已走 (\d+)/)?.[1]||0);}
async function walk(page,n){for(let i=0;i<n;i++)await page.locator('#eulerStep').click();}
async function point(page,x,y){const canvas=page.locator('#cv');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();await page.mouse.click(box.x+x*box.width/720,box.y+y*box.height/600);}

test('native construction can start at A and rejects two disconnected all-even triangles',async({page})=>{
  await page.goto(topic);await page.locator('[data-preset="clear"]').click();
  const positions=[[120,150],[260,150],[190,300],[480,150],[620,150],[550,300]];
  for(const [x,y]of positions)await point(page,x,y);
  await page.locator('[data-em="link"]').click();
  for(const [a,b]of [[0,1],[1,2],[2,0],[3,4],[4,5],[5,3]]){await point(page,...positions[a]);await point(page,...positions[b]);}
  expect(await page.evaluate(()=>graph.edges.length)).toBe(6);
  expect(await page.evaluate(()=>graph.nodes.map(n=>graph.degree(n.id)))).toEqual([2,2,2,2,2,2]);
  await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();
  await expect(page.locator('#eulerAnalysisStatus')).toHaveAttribute('data-exists','false');
  await expect(page.locator('#eulerAnalysisStatus')).toContainText('有边部分分成 2 块');
  await expect(page.locator('#infoBar')).toContainText('已走 0 / 6 条原边');
  await expect(page.locator('#eulerFind')).toBeDisabled();await expect(page.locator('#eulerAuto')).toBeDisabled();
  expect(await page.evaluate(()=>eulerPath.length)).toBe(0);
});

test('isolated A is excluded from edge traversal and the complete triangle starts at B',async({page})=>{
  await open(page);await load(page,'isolated-first');
  await expect(page.locator('#eulerAnalysisStatus')).toContainText('从 B 开始');
  await expect(page.locator('#eulerFactsList')).toContainText('孤立点：A');
  await find(page);await expect(page.locator('#eulerRoute')).toContainText('B → C → D → B');
  await walk(page,3);await expect(page.locator('#eulerProgress')).toContainText('已走 3 / 3 条原边；全部原边各经过一次');
  await expect(page.locator('#eulerStep')).toBeDisabled();await expect(page.locator('#eulerAuto')).toBeDisabled();
});

for(const [key,phrase,route]of [['open','存在开放欧拉迹','A → B → C → D'],['cycle','存在欧拉回路','A → B → C → A']]){
  test(`${key} uses the original three edges exactly once`,async({page})=>{
    await open(page);await load(page,key);await expect(page.locator('#eulerAnalysisStatus')).toContainText(phrase);
    await find(page);await expect(page.locator('#eulerRoute')).toContainText(route);await walk(page,3);
    await expect(page.locator('#infoBar')).toContainText('已走 3 / 3 条原边');await expect(page.locator('#eulerStep')).toBeDisabled();
  });
}

test('four odd vertices, empty graph and singleton have distinct honest outcomes',async({page})=>{
  await open(page);await load(page,'four-odd');
  await expect(page.locator('#eulerAnalysisStatus')).toContainText('4 个奇度顶点');await expect(page.locator('#eulerFind')).toBeDisabled();
  await load(page,'empty');await expect(page.locator('#eulerAnalysisStatus')).toContainText('没有顶点');await expect(page.locator('#eulerFind')).toBeDisabled();
  await load(page,'single');await expect(page.locator('#eulerAnalysisStatus')).toContainText('零步平凡迹');
  await find(page);await expect(page.locator('#eulerProgress')).toContainText('零条边，无需行走');
  await expect(page.locator('#eulerRoute')).toHaveText('完整候选路线：A');await expect(page.locator('#eulerAuto')).toBeDisabled();
});

test('play can pause and resume while reset cancels the current timer chain',async({page})=>{
  await open(page);await find(page);await page.locator('#eulerAuto').click();
  await expect.poll(()=>count(page)).toBeGreaterThan(0);
  await page.locator('#eulerAuto').click();const stopped=await count(page);await page.waitForTimeout(650);
  expect(await count(page)).toBe(stopped);await page.locator('#eulerAuto').click();
  await expect.poll(()=>count(page)).toBeGreaterThan(stopped);
  await page.locator('#eulerReset').click();await expect(page.locator('#eulerStep')).toBeDisabled();
  await page.waitForTimeout(650);await expect(page.locator('#eulerProgress')).toContainText('已走 0 / 10 条原边');
  await expect(page.locator('#eulerReset')).toBeFocused();
});

for(const action of ['reset','example','leave','hidden','pagehide']){
  test(`old queued callbacks cannot advance a new run after ${action}`,async({page})=>{
    test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'过期回调注入只核本地');
    await page.addInitScript(()=>{
      const original=window.setTimeout;
      window.__eulerCallbacks=[];window.__hidden=false;
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__hidden});
      window.setTimeout=function(fn,ms,...args){if(ms===500&&typeof fn==='function')window.__eulerCallbacks.push(fn);return original(fn,ms,...args);};
    });
    await open(page);await find(page);await page.locator('#eulerAuto').click();
    await page.evaluate(()=>{window.__oldEulerCallbacks=[...window.__eulerCallbacks];});
    expect(await page.evaluate(()=>window.__oldEulerCallbacks.length)).toBeGreaterThan(0);
    if(action==='reset')await page.locator('#eulerReset').click();
    if(action==='example')await load(page,'open');
    if(action==='leave'){
      await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();
      await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();
    }
    if(action==='hidden')await page.evaluate(()=>{window.__hidden=true;document.dispatchEvent(new Event('visibilitychange'));window.__hidden=false;document.dispatchEvent(new Event('visibilitychange'));});
    if(action==='pagehide')await page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'));window.dispatchEvent(new Event('pageshow'));});
    await expect(page.locator('#eulerAuto')).toHaveText('自动播放');
    await find(page);await page.locator('#eulerAuto').click();const before=await count(page);
    const timer=await page.evaluate(()=>eulerTimer);
    expect(timer).not.toBeNull();
    await page.evaluate(()=>window.__oldEulerCallbacks.forEach(fn=>fn()));
    expect(await page.evaluate(()=>eulerTimer)).toBe(timer);
    expect(await count(page)).toBe(before);await page.locator('#eulerAuto').click();
    await page.waitForTimeout(650);expect(await count(page)).toBe(before);
  });
}

test('keyboard controls load and walk an open trail without losing focus',async({page})=>{
  await page.goto(topic);const tab=page.getByRole('button',{name:'🔗 欧拉路径',exact:true});
  await tab.focus();await page.keyboard.press('Enter');await page.locator('#eulerExample').selectOption('open');
  await page.locator('#eulerLoad').focus();await page.keyboard.press('Space');await expect(page.locator('#eulerLoad')).toBeFocused();
  await page.locator('#eulerFind').focus();await page.keyboard.press('Enter');await expect(page.locator('#eulerFind')).toBeFocused();
  await page.locator('#eulerStep').focus();await page.keyboard.press('Space');
  await expect(page.locator('#eulerStep')).toBeFocused();await expect(page.locator('#eulerProgress')).toContainText('已走 1 / 3');
});

test('touch controls and 320px layout keep actual progress readable',async({page,isMobile})=>{
  await page.setViewportSize({width:320,height:900});await open(page);
  await page.locator('#eulerExample').selectOption('cycle');
  for(const id of ['eulerLoad','eulerFind','eulerStep']){
    if(isMobile)await page.locator('#'+id).tap();else await page.locator('#'+id).click();
  }
  await expect(page.locator('#eulerProgress')).toContainText('已走 1 / 3');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.locator('#eulerAnalysisStatus')).toContainText('存在欧拉回路');
});

test('missing Euler script disables solving honestly and preserves graph and tree controls',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'脚本故障注入只核本地');
  await page.route('**/assets/euler-trail-model.js',route=>route.abort());
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await open(page);await expect(page.locator('#eulerAnalysisStatus')).toContainText('模型尚未准备好');
  await expect(page.locator('#eulerFind')).toBeDisabled();await expect(page.locator('#eulerStep')).toBeDisabled();await expect(page.locator('#eulerAuto')).toBeDisabled();
  await load(page,'cycle');await expect(page.locator('#eulerFind')).toBeDisabled();
  await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','false');
  await page.locator('#treePreset').click();await expect(page.locator('#treeChoices input')).toHaveCount(12);
  expect(errors).toEqual([]);
});

test('finding and walking a trail does not write a course completion record',async({page})=>{
  await open(page);const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
  await load(page,'cycle');await find(page);await walk(page,3);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
});

test('Euler quiz includes connectivity, retains feedback and cannot overwrite another mode',async({page})=>{
  await page.goto(topic);await page.getByRole('button',{name:'🎯 互动练习',exact:true}).click();
  await page.getByRole('button',{name:'9',exact:true}).click();
  await expect(page.locator('#quizNext')).toBeFocused();await page.locator('#quizNext').click();
  await expect(page.locator('#quizQuestion')).toContainText('至少有一条边的无向简单图');
  await page.getByRole('button',{name:'只要求奇度顶点数为 0 或 2',exact:true}).click();
  await expect(page.locator('#quizFeedback')).toContainText('错误');
  await expect(page.locator('#quizFeedback')).toContainText('有边部分是否连通');
  await expect(page.getByRole('button',{name:'有边部分连通，且奇度顶点数为 0 或 2',exact:true})).toHaveClass(/correct/);
  await page.waitForTimeout(1700);await expect(page.locator('#quizQuestion')).toContainText('存在欧拉迹');
  await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();await load(page,'open');await find(page);
  await page.waitForTimeout(1700);await expect(page.locator('#eulerAnalysisStatus')).toContainText('存在开放欧拉迹');
  await expect(page.locator('#eulerRoute')).toContainText('A → B → C → D');await expect(page.locator('#quizQuestion')).toHaveCount(0);
});

test('seven native quiz questions keep the original completion threshold and retry preserves the saved record',async({page})=>{
  await page.goto(topic);await page.getByRole('button',{name:'🎯 互动练习',exact:true}).click();
  const answers=['9','有边部分连通，且奇度顶点数为 0 或 2','n-1','恰好一次','队列','10','存在环'];
  for(let index=0;index<answers.length;index++){
    await expect(page.locator('#quizQuestion')).toContainText(`第 ${index+1} 题`);
    if(index===3)await expect(page.locator('#quizQuestion')).toContainText('除首尾重复的起点外');
    const button=page.getByRole('button',{name:answers[index],exact:true});await button.focus();await page.keyboard.press('Space');
    await expect(page.locator('#quizFeedback')).toContainText('正确');await expect(page.locator('#quizNext')).toBeFocused();
    await expect(page.locator('#quizScore')).toContainText(`已答对 ${index+1}/7`);
    if(index<6)expect(await page.evaluate(()=>PageProgress.isDone('discrete-math'))).toBe(false);
    await page.keyboard.press('Enter');
  }
  await expect(page.locator('#quizScore')).toContainText('本轮练习已完成');await expect(page.locator('#quizScore')).not.toContainText('已掌握');
  expect(await page.evaluate(()=>PageProgress.isDone('discrete-math'))).toBe(true);
  const saved=await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'));
  await page.getByRole('button',{name:'重新练习',exact:true}).click();await expect(page.locator('#quizScore')).toHaveText('已答对 0/7');
  await expect(page.locator('#quizQuestion')).toContainText('第 1 题');
  expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(saved);
});

test('file opening loads both graph models and uses the full original edge count',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'文件直开只核本地');
  await open(page,pathToFileURL(resolve(__dirname,'../../math/uni/discrete-math.html')).href);await load(page,'isolated-first');await find(page);await walk(page,3);
  await expect(page.locator('#infoBar')).toContainText('已走 3 / 3 条原边');
});

test('built project subpath includes Euler model and rejects disconnected triangles',async({page},testInfo)=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'发布包构建只核本地');
  test.skip(testInfo.project.name!=='desktop','发布包单次桌面检查');
  const release=await startReleaseServer();
  try{await open(page,new URL('math/uni/discrete-math.html',release.base).href);await load(page,'disconnected');await expect(page.locator('#eulerAnalysisStatus')).toHaveAttribute('data-exists','false');await expect(page.locator('#eulerProgress')).toContainText('已走 0 / 6 条原边');}
  finally{await release.close();}
});
