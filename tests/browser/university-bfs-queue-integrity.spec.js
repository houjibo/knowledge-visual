const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/discrete-math.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/uni/discrete-math.html';
const tab=page=>page.getByRole('button',{name:'🔍 遍历算法',exact:true});
async function open(page,url=topic){await page.goto(url);await tab(page).click();}
async function load(page,key){await page.locator('#bfsExample').selectOption(key);await page.locator('#bfsLoad').click();}
async function initialize(page){await page.locator('#bfsRun').click();}
async function step(page,n=1){for(let i=0;i<n;i++)await page.locator('#bfsStepBtn').click();}
async function point(page,x,y){const cv=page.locator('#cv');await cv.scrollIntoViewIfNeeded();const b=await cv.boundingBox();const position={x:b.x+x*b.width/720,y:b.y+y*b.height/600};expect(await cv.evaluate((element,p)=>document.elementFromPoint(p.x,p.y)===element,position)).toBe(true);await page.mouse.click(position.x,position.y);}
const row=(page,id)=>page.locator(`#bfsRows tr[data-node-id="${id}"]`);

test('native E selection followed by rebuilding A-B cannot search a nonexistent vertex',async({page})=>{
  await open(page);await page.locator('#bfsStart').selectOption('4');await initialize(page);
  await expect(page.locator('#bfsQueue')).toHaveText('E');
  await page.locator('.tab[data-mode="explore"]').click();await page.locator('[data-preset="clear"]').click();
  await point(page,180,220);await point(page,470,220);await page.locator('[data-em="link"]').click();await point(page,180,220);await point(page,470,220);
  await tab(page).click();await expect(page.locator('#bfsStart')).toHaveValue('0');
  await expect(page.locator('#bfsStart option')).toHaveText(['A','B']);await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','idle');
  await initialize(page);await expect(page.locator('#bfsQueue')).toHaveText('A');await expect(page.locator('#bfsProcessed')).toHaveText('空');
  await step(page,2);await expect(page.locator('#bfsProcessed')).toHaveText('A → B');
  await expect(page.locator('#bfsStatus')).toContainText('2/2');await expect(page.locator('#infoBar')).toContainText('起点：A');
  expect(await page.evaluate(()=>bfsState.processed.every(id=>graph.nodes.some(node=>node.id===id)))).toBe(true);
});

test('diamond steps show FIFO discovery and processing separately without duplicate D',async({page})=>{
  await open(page);await load(page,'diamond');await initialize(page);
  await expect(page.locator('#bfsQueue')).toHaveText('A');await expect(page.locator('#bfsDiscovered')).toHaveText('A');
  await expect(page.locator('#bfsProcessed')).toHaveText('空');await expect(row(page,0)).toHaveText('A0—排队');
  await step(page);await expect(page.locator('#bfsQueue')).toHaveText('B → C');
  await expect(page.locator('#bfsProcessed')).toHaveText('A');await expect(row(page,1)).toHaveText('B1A排队');await expect(row(page,3)).toContainText('未发现');
  await step(page);await expect(page.locator('#bfsQueue')).toHaveText('C → D');
  await expect(row(page,3)).toHaveText('D2B排队');await expect(page.locator('#bfsStepDetails')).toContainText('新发现并入队：D');
  await step(page);await expect(page.locator('#bfsQueue')).toHaveText('D');
  await expect(page.locator('#bfsStepDetails')).toContainText('新发现并入队：空');
  await expect(page.locator('#bfsDiscovered')).toHaveText('A → B → C → D');
  await step(page);await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','complete');
  await expect(page.locator('#bfsProcessed')).toHaveText('A → B → C → D');await expect(page.locator('#bfsQueue')).toHaveText('空');
  await expect(page.locator('#bfsStepBtn')).toBeDisabled();await expect(page.locator('#bfsRemaining')).toHaveText('不可达：空');
});

test('cycle discovers both neighbors at level one and never queues an already discovered vertex',async({page})=>{
  await open(page);await load(page,'cycle');await initialize(page);await step(page);
  await expect(page.locator('#bfsQueue')).toHaveText('B → C');await expect(row(page,2)).toHaveText('C1A排队');
  await step(page);await expect(page.locator('#bfsQueue')).toHaveText('C');await expect(page.locator('#bfsStepDetails')).toContainText('新发现并入队：空');
  await step(page);await expect(page.locator('#bfsProcessed')).toHaveText('A → B → C');await expect(page.locator('#bfsStatus')).toContainText('3/3');
});

test('disconnected graph reports undiscovered while running and unreachable only at source completion',async({page})=>{
  await open(page);await load(page,'disconnected');await initialize(page);await step(page);
  await expect(page.locator('#bfsRemaining')).toHaveText('未发现：C、D、E');await expect(row(page,3)).toContainText('未发现');
  await step(page,2);await expect(page.locator('#bfsStatus')).toContainText('3/5');await expect(page.locator('#bfsStatus')).toContainText('2 个顶点不可达：D、E');
  await expect(page.locator('#bfsRemaining')).toHaveText('不可达：D、E');await expect(row(page,3)).toHaveText('D——不可达');
  await page.locator('#bfsStart').selectOption('3');await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','idle');
  await expect(page.locator('#bfsQueue')).toHaveText('尚未初始化');await initialize(page);await step(page,2);
  await expect(page.locator('#bfsProcessed')).toHaveText('D → E');await expect(page.locator('#bfsStatus')).toContainText('2/5');
  await expect(page.locator('#bfsRemaining')).toHaveText('不可达：A、B、C');
});

test('isolated start, singleton and empty graph have honest distinct outcomes',async({page})=>{
  await open(page);await load(page,'isolated');await initialize(page);await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','running');
  await expect(page.locator('#bfsQueue')).toHaveText('A');await step(page);await expect(page.locator('#bfsStatus')).toContainText('1/4');
  await expect(page.locator('#bfsRemaining')).toHaveText('不可达：B、C、D');
  await page.locator('#bfsStart').selectOption('1');await initialize(page);await step(page,3);await expect(page.locator('#bfsProcessed')).toHaveText('B → C → D');
  await expect(page.locator('#bfsRemaining')).toHaveText('不可达：A');
  await load(page,'single');await initialize(page);await step(page);await expect(page.locator('#bfsStatus')).toContainText('1/1');
  await load(page,'empty');await expect(page.locator('#bfsStatus')).toContainText('没有顶点');await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','idle');
  await expect(page.locator('#bfsRun')).toBeDisabled();await expect(page.locator('#bfsStart')).toBeDisabled();await expect(page.locator('#bfsStepBtn')).toBeDisabled();
  await expect(page.locator('#infoBar')).not.toContainText('1/1');
});

for(const source of ['explore','euler','hamilton-k5','hamilton-petersen','tree','bfs']){
  test(`new graph from ${source} clears old queue and selects a current start`,async({page})=>{
    await open(page);await load(page,'diamond');await page.locator('#bfsStart').selectOption('3');await initialize(page);await step(page);
    if(source==='explore'){await page.locator('.tab[data-mode="explore"]').click();await page.locator('[data-preset="complete5"]').click();}
    if(source==='euler'){await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();await page.locator('#eulerExample').selectOption('isolated-first');await page.locator('#eulerLoad').click();}
    if(source.startsWith('hamilton')){await page.locator('.tab[data-mode="hamilton"]').click();await page.locator(source==='hamilton-k5'?'#hamPresetK5':'#hamPresetPetersen').click();}
    if(source==='tree'){await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();await page.locator('#treePreset').click();}
    if(source==='bfs')await load(page,'diamond'); // Same labeled graph still means a fresh example.
    await tab(page).click();await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','idle');await expect(page.locator('#bfsStart')).toHaveValue('0');
    await expect(page.locator('#bfsQueue')).toHaveText('尚未初始化');await expect(page.locator('#bfsStepBtn')).toBeDisabled();
    await initialize(page);await expect(page.locator('#bfsQueue')).toHaveText('A');await expect(page.locator('#bfsProcessed')).toHaveText('空');
  });
}

for(const edit of ['add','link','delete']){
  test(`native ${edit} structure edit clears an old BFS even when its start ID still exists`,async({page})=>{
    await open(page);await load(page,'diamond');await page.locator('#bfsStart').selectOption('2');await initialize(page);await step(page);
    await page.locator('.tab[data-mode="explore"]').click();await page.locator(`[data-em="${edit}"]`).click();
    if(edit==='add')await point(page,70,70);
    if(edit==='link'){await point(page,180,280);await point(page,540,280);}
    if(edit==='delete')await point(page,180,280);
    const size=await page.evaluate(()=>[graph.nodes.length,graph.edges.length]);
    expect(size).toEqual(edit==='add'?[5,4]:edit==='link'?[4,5]:[3,2]);
    await tab(page).click();await expect(page.locator('#bfsStatus')).toHaveAttribute('data-phase','idle');await expect(page.locator('#bfsStart')).toHaveValue('0');
    await initialize(page);await expect(page.locator('#bfsQueue')).toHaveText('A');
  });
}

test('native movement and leaving a mode preserve the same unchanging search',async({page})=>{
  await open(page);await load(page,'diamond');await initialize(page);await step(page);const before=await page.evaluate(()=>JSON.stringify(bfsState));
  await page.locator('.tab[data-mode="explore"]').click();await page.locator('[data-em="move"]').click();
  const cv=page.locator('#cv');await cv.scrollIntoViewIfNeeded();const b=await cv.boundingBox();
  await page.mouse.move(b.x+360*b.width/720,b.y+110*b.height/600);await page.mouse.down();await page.mouse.move(b.x+380*b.width/720,b.y+130*b.height/600);await page.mouse.up();
  const position=await page.evaluate(()=>({x:graph.nodes[0].x,y:graph.nodes[0].y}));const pixel=Math.max(720/b.width,600/b.height);expect(Math.abs(position.x-380)).toBeLessThanOrEqual(pixel+.1);expect(Math.abs(position.y-130)).toBeLessThanOrEqual(pixel+.1);expect(position.x-360).toBeGreaterThan(10);expect(position.y-110).toBeGreaterThan(10);
  await tab(page).click();expect(await page.evaluate(()=>JSON.stringify(bfsState))).toBe(before);await expect(page.locator('#bfsQueue')).toHaveText('B → C');
  await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();await page.locator('#eulerFind').click();await tab(page).click();
  expect(await page.evaluate(()=>JSON.stringify(bfsState))).toBe(before);await step(page);await expect(page.locator('#bfsQueue')).toHaveText('C → D');
});

test('native keyboard initializes, processes, changes start and resets while preserving focus',async({page})=>{
  await page.goto(topic);await tab(page).focus();await page.keyboard.press('Enter');await load(page,'diamond');
  await page.locator('#bfsRun').focus();await page.keyboard.press('Space');await expect(page.locator('#bfsRun')).toBeFocused();
  await page.locator('#bfsStepBtn').focus();await page.keyboard.press('Enter');await expect(page.locator('#bfsStepBtn')).toBeFocused();
  await expect(page.locator('#bfsQueue')).toHaveText('B → C');await page.locator('#bfsStart').focus();
  await page.keyboard.press('d');
  await expect(page.locator('#bfsStart')).toHaveValue('3');await expect(page.locator('#bfsStart')).toBeFocused();await expect(page.locator('#bfsStepBtn')).toBeDisabled();
  await initialize(page);await expect(page.locator('#bfsQueue')).toHaveText('D');await step(page);
  await page.locator('#bfsReset').focus();await page.keyboard.press('Space');await expect(page.locator('#bfsReset')).toBeFocused();
  await expect(page.locator('#bfsStart')).toHaveValue('3');await expect(page.locator('#bfsQueue')).toHaveText('尚未初始化');
});

test('actual tap and 320px layout retain readable queue and table states',async({page,isMobile})=>{
  await page.setViewportSize({width:320,height:900});await open(page);await page.locator('#bfsExample').selectOption('diamond');
  for(const id of ['bfsLoad','bfsRun','bfsStepBtn']){if(isMobile)await page.locator('#'+id).tap();else await page.locator('#'+id).click();}
  await expect(page.locator('#bfsQueue')).toHaveText('B → C');await expect(row(page,1)).toHaveText('B1A排队');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.setViewportSize({width:390,height:844});await expect(page.locator('#bfsQueue')).toHaveText('B → C');
});

test('missing BFS script disables only this search and leaves Euler and tree usable',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'脚本故障注入只核本地');
  await page.route('**/assets/bfs-queue-model.js',route=>route.abort());const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await open(page);await expect(page.locator('#bfsStatus')).toContainText('BFS模型尚未准备好');await expect(page.locator('#bfsRun')).toBeDisabled();await expect(page.locator('#bfsStepBtn')).toBeDisabled();
  await load(page,'diamond');await expect(page.locator('#bfsRun')).toBeDisabled();
  await page.getByRole('button',{name:'🔗 欧拉路径',exact:true}).click();await page.locator('#eulerExample').selectOption('cycle');await page.locator('#eulerLoad').click();await page.locator('#eulerFind').click();
  await expect(page.locator('#eulerRoute')).toContainText('A → B → C → A');
  await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();await page.locator('#treePreset').click();await expect(page.locator('#treeChoices input')).toHaveCount(12);expect(errors).toEqual([]);
});

test('BFS initialization, all steps and reset do not write a course completion record',async({page})=>{
  await open(page);const before=await page.evaluate(()=>JSON.stringify({...localStorage}));await load(page,'diamond');await initialize(page);await step(page,4);await page.locator('#bfsReset').click();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
});

test('file opening loads the BFS model and shows a real queue',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'文件直开只核本地');
  await open(page,pathToFileURL(resolve(__dirname,'../../math/uni/discrete-math.html')).href);await load(page,'diamond');await initialize(page);await step(page);
  await expect(page.locator('#bfsQueue')).toHaveText('B → C');await expect(page.locator('#bfsProcessed')).toHaveText('A');
});

test('built project subpath includes BFS model and completes only the source component',async({page},testInfo)=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'发布包构建只核本地');test.skip(testInfo.project.name!=='desktop','发布包单次桌面检查');
  const release=await startReleaseServer('bfs-queue-integrity');
  try{await open(page,new URL('math/uni/discrete-math.html',release.base).href);await load(page,'disconnected');await initialize(page);await step(page,3);
    await expect(page.locator('#bfsStatus')).toContainText('3/5');await expect(page.locator('#bfsRemaining')).toHaveText('不可达：D、E');
  }finally{await release.close();}
});
