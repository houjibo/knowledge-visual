const {test, expect} = require('@playwright/test');
const topic = process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/discrete-math.html', process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/, '/')).href
  : '/math/uni/discrete-math.html';
const tab = page => page.locator('.tab[data-mode=hamilton]');
async function point(page, node, size) {
  const canvas = page.locator('#cv'); await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  await page.mouse.click(box.x + node.x * box.width / size.W, box.y + node.y * box.height / size.H);
}

test('actual vertex deletion clears the completed old route before Hamilton reentry', async ({page}) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(topic); await tab(page).click(); await page.locator('#hamPresetK5').click();
  const original = await page.evaluate(() => ({W, H, nodes: graph.nodes.map(({id,x,y}) => ({id,x,y}))}));
  for (const node of original.nodes) await point(page, node, original);
  await expect(page.locator('#infoBar')).toContainText('5/5');
  await expect(page.locator('#infoBar')).toContainText('完成');
  await page.locator('.tab[data-mode=explore]').click(); await page.locator('[data-em=delete]').click();
  await point(page, original.nodes[4], original);
  expect(await page.evaluate(() => graph.nodes.map(node => node.id))).toEqual([0,1,2,3]);
  await tab(page).click();
  const displayed = await page.locator('#infoBar').textContent();
  expect(errors).toEqual([]);
  expect(displayed).toContain('0/4');
});

async function open(page, url=topic) { await page.goto(url); await tab(page).click(); }
async function add(page, id, touch=false) {
  await page.locator('#hamVertex').selectOption(String(id));
  if (touch) await page.locator('#hamAdd').tap(); else await page.locator('#hamAdd').click();
}
async function cycle(page) {
  await page.locator('#hamPresetCycle').click();
  for (const id of [0,1,2,3,4]) await add(page,id);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','true');
}
async function closingPixels(page) {
  return page.evaluate(() => {
    const canvas=document.querySelector('#cv'), context=canvas.getContext('2d');
    const from=graph.nodes.find(n=>n.id===4),to=graph.nodes.find(n=>n.id===0);
    const data=context.getImageData(0,0,canvas.width,canvas.height).data;let count=0;
    for(let step=20;step<=80;step++)for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      const x=Math.round(from.x+(to.x-from.x)*step/100)+dx,y=Math.round(from.y+(to.y-from.y)*step/100)+dy;
      const at=(y*canvas.width+x)*4;
      if(data[at]>200&&data[at+1]>120&&data[at+2]<100&&data[at+3]>0)count++;
    }
    return count;
  });
}

test('native C5 completion paints the actual closing edge and repeats the start in its route',async({page})=>{
  await open(page);await page.locator('#hamPresetCycle').click();
  for(const id of [0,1,2,3])await add(page,id);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
  expect(await closingPixels(page)).toBe(0);
  await add(page,4);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','true');
  await expect(page.locator('#hamRoute')).toContainText('A → B → C → D → E → A');
  await expect(page.locator('#hamEdges')).toContainText('闭合原边：E—A');
  expect(await closingPixels(page)).toBeGreaterThan(6);
  // C5 has degree2<5/2 and still has the constructed cycle: Dirac is sufficient.
  expect(await page.evaluate(()=>graph.nodes.every(n=>graph.degree(n.id)===2))).toBe(true);
  await expect(page.locator('#panelContent')).toContainText('不满足这个条件也可能有回路');
  const panel=await page.locator('.panel').evaluate(el=>({content:el.scrollHeight,visible:el.clientHeight}));expect(panel.content).toBeLessThanOrEqual(panel.visible+1);
});

test('all vertices of a chain form an open path, and undo/reset remove the old completion',async({page})=>{
  await open(page);await page.locator('#hamPresetChain').click();
  for(const id of [0,1,2,3,4])await add(page,id);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-state','path');
  await expect(page.locator('#hamStatus')).toContainText('当前是开放路径');
  await expect(page.locator('#hamStatus')).toContainText('这不表示该图没有回路');
  await expect(page.locator('#infoBar')).toContainText('5/5');await expect(page.locator('#infoBar')).not.toContainText('完成');
  await expect(page.locator('#hamEdges')).not.toContainText('闭合原边');
  await page.locator('#hamUndo').click();await expect(page.locator('#hamUndo')).toBeFocused();
  await expect(page.locator('#infoBar')).toContainText('4/5');
  await add(page,4);await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
  await page.locator('#hamReset').click();await expect(page.locator('#hamReset')).toBeFocused();
  await expect(page.locator('#infoBar')).toContainText('0/5');await expect(page.locator('#hamUndo')).toBeDisabled();
});

test('duplicate and non-neighbor attempts explain the error and preserve the valid prefix',async({page})=>{
  await open(page);await page.locator('#hamPresetCycle').click();await add(page,0);
  await add(page,2);await expect(page.locator('#hamStatus')).toContainText('没有原边');
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-error','true');
  await expect(page.locator('#hamRoute')).toHaveText('当前顺序：A');
  await add(page,0);await expect(page.locator('#hamStatus')).toContainText('已经访问');
  await expect(page.locator('#infoBar')).toContainText('1/5');
  await add(page,1);await expect(page.locator('#hamStatus')).toHaveAttribute('data-error','false');
  await expect(page.locator('#hamRoute')).toHaveText('当前顺序：A → B');await expect(page.locator('#hamAdd')).toBeFocused();
});

test('empty and singleton graphs cannot become cycles from an empty or all-visited answer',async({page})=>{
  await open(page);await page.locator('#hamPresetEmpty').click();
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-state','empty');
  await expect(page.locator('#hamStatus')).toContainText('没有顶点');
  await expect(page.locator('#hamVertex')).toBeDisabled();await expect(page.locator('#hamAdd')).toBeDisabled();
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
  await page.locator('#hamPresetSingle').click();await add(page,0);
  await expect(page.locator('#infoBar')).toContainText('1/1');await expect(page.locator('#infoBar')).not.toContainText('完成');
  await expect(page.locator('#hamStatus')).toContainText('至少有三个顶点');
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
  await page.locator('#hamUndo').click();await expect(page.locator('#infoBar')).toContainText('0/1');
});

test('all native graph loaders replace actual topology and clear route even for an isomorphic reload',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);await cycle(page);
  for(const[id,n,m]of[['hamPresetCycle',5,5],['hamPresetK5',5,10],['hamPresetPetersen',10,15],['hamPresetChain',5,4],['hamPresetEmpty',0,0],['hamPresetSingle',1,0]]){
    await page.locator('#'+id).click();await expect(page.locator('#'+id)).toBeFocused();
    expect(await page.evaluate(()=>[graph.nodes.length,graph.edges.length])).toEqual([n,m]);
    await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
    if(n)await expect(page.locator('#infoBar')).toContainText('0/'+n);
  }
  expect(errors).toEqual([]);
});

test('first BFS entry and other unchanged modes preserve the same completed Hamilton route',async({page})=>{
  await open(page);await cycle(page);
  for(const mode of ['bfs','euler','tree','adjacency','quiz','explore']){
    await page.locator('.tab[data-mode='+mode+']').click();await tab(page).click();
    await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','true');
    await expect(page.locator('#hamRoute')).toContainText('A → B → C → D → E → A');
  }
});

test('real coordinate movement preserves the current route and its closing edge',async({page})=>{
  await open(page);await cycle(page);await page.locator('.tab[data-mode=explore]').click();await page.locator('[data-em=move]').click();
  const original=await page.evaluate(()=>({W,H,node:{...graph.nodes[0]}}));
  const cv=page.locator('#cv');await cv.scrollIntoViewIfNeeded();const box=await cv.boundingBox();
  const x=box.x+original.node.x*box.width/original.W,y=box.y+original.node.y*box.height/original.H;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+30*box.width/original.W,y+25*box.height/original.H);await page.mouse.up();
  const moved=await page.evaluate(()=>({...graph.nodes[0]}));expect(moved.x-original.node.x).toBeGreaterThan(15);expect(moved.y-original.node.y).toBeGreaterThan(15);
  await tab(page).click();await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','true');
  await expect(page.locator('#hamRoute')).toContainText('E → A');
});

test('actual add then delete back to the old topology does not resurrect the previous route',async({page})=>{
  await open(page);await cycle(page);await page.locator('.tab[data-mode=explore]').click();
  await page.locator('[data-em=add]').click();const size=await page.evaluate(()=>({W,H}));await point(page,{x:80,y:440},size);
  expect(await page.evaluate(()=>graph.nodes.length)).toBe(6);
  await page.locator('[data-em=delete]').click();await point(page,{x:80,y:440},size);
  expect(await page.evaluate(()=>[graph.nodes.length,graph.edges.length])).toEqual([5,5]);
  await tab(page).click();await expect(page.locator('#infoBar')).toContainText('0/5');
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
});

test('real adjacency edge changes invalidate the route on both adding and removing the same edge',async({page})=>{
  await open(page);await cycle(page);await page.locator('.tab[data-mode=adjacency]').click();
  await page.locator('#adjEdgeA').selectOption('0');await page.locator('#adjEdgeB').selectOption('2');await page.locator('#adjToggleEdge').click();
  expect(await page.evaluate(()=>graph.edges.length)).toBe(6);await tab(page).click();await expect(page.locator('#infoBar')).toContainText('0/5');
  await page.locator('.tab[data-mode=adjacency]').click();await page.locator('#adjToggleEdge').click();
  expect(await page.evaluate(()=>graph.edges.length)).toBe(5);await tab(page).click();await expect(page.locator('#infoBar')).toContainText('0/5');
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
});

test('editing only a Hamilton route preserves an already correct adjacency answer',async({page})=>{
  await page.goto(topic);await page.locator('.tab[data-mode=adjacency]').click();await page.locator('#adjExample').selectOption('triangle-isolate');await page.locator('#adjLoad').click();
  const matrix=[[0,1,1,0],[1,0,1,0],[1,1,0,0],[0,0,0,0]];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let i=0;i<=matrix[a][b];i++)await page.locator(`#adjCell-${a}-${b}`).click();
  await page.locator('#adjCheck').click();await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome','correct');
  await tab(page).click();await add(page,0);await add(page,1);await page.locator('#hamUndo').click();await page.locator('#hamReset').click();
  await page.locator('.tab[data-mode=adjacency]').click();await expect(page.locator('#adjStatus')).toHaveAttribute('data-outcome','correct');
  await expect(page.locator('#adjCell-0-1')).toHaveText('1');
});

test('native keyboard activation can load, append, undo and reset with visible focus',async({page})=>{
  await page.goto(topic);const entry=page.getByRole('button',{name:'🔄 哈密顿回路',exact:true});await entry.focus();await page.keyboard.press('Enter');
  await page.locator('#hamPresetCycle').focus();await page.keyboard.press('Space');await expect(page.locator('#hamPresetCycle')).toBeFocused();
  await page.locator('#hamVertex').focus();await page.keyboard.press('Home');await expect(page.locator('#hamVertex')).toHaveValue('0');
  await page.locator('#hamAdd').focus();await page.keyboard.press('Enter');await expect(page.locator('#hamAdd')).toBeFocused();
  await page.locator('#hamVertex').focus();await page.keyboard.press('Home');await page.keyboard.press('B');await expect(page.locator('#hamVertex')).toHaveValue('1');
  await page.locator('#hamAdd').focus();await page.keyboard.press('Space');await expect(page.locator('#hamRoute')).toHaveText('当前顺序：A → B');
  await page.locator('#hamUndo').focus();await page.keyboard.press('Enter');await expect(page.locator('#hamUndo')).toBeFocused();
  await page.locator('#hamReset').focus();await page.keyboard.press('Space');await expect(page.locator('#hamReset')).toBeFocused();
  await expect(page.locator('#infoBar')).toContainText('0/5');
  expect(await page.locator('#hamReset').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
});

for(const width of [320,390])test(`native ${width}px controls keep the completed cycle and feedback readable`,async({page,isMobile})=>{
  await page.setViewportSize({width,height:1000});await open(page);await page.locator('#hamPresetCycle').click();
  for(const id of [0,1,2,3,4])await add(page,id,isMobile);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const status=await page.locator('#hamStatus').boundingBox();expect(status.x).toBeGreaterThanOrEqual(0);expect(status.x+status.width).toBeLessThanOrEqual(width);
  expect((await page.locator('#hamAdd').boundingBox()).height).toBeGreaterThanOrEqual(44);
  const panel=await page.locator('.panel').evaluate(el=>({content:el.scrollHeight,visible:el.clientHeight}));expect(panel.content).toBeLessThanOrEqual(panel.visible+1);
  if(isMobile)await page.locator('#hamUndo').tap();else await page.locator('#hamUndo').click();
  await expect(page.locator('#infoBar')).toContainText('4/5');
});

test('route completion and resets never write a course completion record',async({page})=>{
  await open(page);const before=await page.evaluate(()=>JSON.stringify({...localStorage}));await cycle(page);await page.locator('#hamUndo').click();await page.locator('#hamReset').click();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
});

for(const fault of ['missing','partial'])test(`${fault} Hamilton model disables route verification and leaves four existing modes usable`,async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'哈密顿脚本故障注入只核本地');
  await page.route('**/assets/hamilton-route-model.js',route=>fault==='missing'?route.abort():route.fulfill({contentType:'text/javascript',body:'window.HamiltonRouteModel={};'}));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-state','unavailable');await expect(page.locator('#hamAdd')).toBeDisabled();await expect(page.locator('#hamUndo')).toBeDisabled();
  await page.locator('.tab[data-mode=bfs]').click();await page.locator('#bfsExample').selectOption('diamond');await page.locator('#bfsLoad').click();await page.locator('#bfsRun').click();await page.locator('#bfsStepBtn').click();await expect(page.locator('#bfsQueue')).toHaveText('B → C');
  await page.locator('.tab[data-mode=adjacency]').click();await page.locator('#adjExample').selectOption('triangle-isolate');await page.locator('#adjLoad').click();await expect(page.locator('#adjCell-0-0')).toBeEnabled();
  await page.locator('.tab[data-mode=euler]').click();await page.locator('#eulerExample').selectOption('cycle');await page.locator('#eulerLoad').click();await page.locator('#eulerFind').click();await expect(page.locator('#eulerRoute')).toContainText('A → B → C → A');
  await page.locator('.tab[data-mode=tree]').click();await page.locator('#treePreset').click();await expect(page.locator('#treeChoices input')).toHaveCount(12);
  expect(errors).toEqual([]);
});

test('file opening supports a native Hamilton cycle with the new model',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'文件直开只核本地');const{resolve}=require('node:path');const{pathToFileURL}=require('node:url');
  await open(page,pathToFileURL(resolve(__dirname,'../../math/uni/discrete-math.html')).href);await cycle(page);await expect(page.locator('#hamEdges')).toContainText('E—A');
});

test('built project subpath includes the route model and paints a completed cycle',async({page},testInfo)=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'发布包构建只核本地');test.skip(testInfo.project.name!=='desktop','发布包单次桌面检查');
  const{startReleaseServer}=require('./release-server');const release=await startReleaseServer('hamilton-route-integrity');
  try{await open(page,new URL('math/uni/discrete-math.html',release.base).href);await cycle(page);expect(await closingPixels(page)).toBeGreaterThan(6);}finally{await release.close();}
});

for(const scenario of ['bfs','euler','tree','explore'])test(`${scenario} can reload the same graph without retaining a previous partial route`,async({page})=>{
  await page.goto(topic);
  const loadSame=async()=>{
    await page.locator('.tab[data-mode='+scenario+']').click();
    if(scenario==='bfs'){await page.locator('#bfsExample').selectOption('diamond');await page.locator('#bfsLoad').click();}
    else if(scenario==='euler'){await page.locator('#eulerExample').selectOption('cycle');await page.locator('#eulerLoad').click();}
    else if(scenario==='tree')await page.locator('#treePreset').click();
    else await page.locator('[data-preset=complete5]').click();
  };
  await loadSame();const before=await page.evaluate(()=>({ids:graph.nodes.map(n=>n.id),edges:graph.edges.map(({a,b})=>[Math.min(a,b),Math.max(a,b)]).sort()}));
  await tab(page).click();await add(page,0);await expect(page.locator('#infoBar')).toContainText('1/'+before.ids.length);
  await loadSame();expect(await page.evaluate(()=>({ids:graph.nodes.map(n=>n.id),edges:graph.edges.map(({a,b})=>[Math.min(a,b),Math.max(a,b)]).sort()}))).toEqual(before);
  await tab(page).click();await expect(page.locator('#infoBar')).toContainText('0/'+before.ids.length);
  await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
});

test('native free-graph linking invalidates the old route using the real added edge',async({page})=>{
  await open(page);await cycle(page);await page.locator('.tab[data-mode=explore]').click();await page.locator('[data-em=link]').click();
  const actual=await page.evaluate(()=>({W,H,nodes:graph.nodes.map(({id,x,y})=>({id,x,y}))}));
  await point(page,actual.nodes[0],actual);await point(page,actual.nodes[2],actual);
  expect(await page.evaluate(()=>graph.edges.filter(e=>e.a===0&&e.b===2||e.a===2&&e.b===0).length)).toBe(1);
  expect(await page.evaluate(()=>graph.edges.length)).toBe(6);
  await tab(page).click();await expect(page.locator('#infoBar')).toContainText('0/5');await expect(page.locator('#hamStatus')).toHaveAttribute('data-cycle','false');
});
