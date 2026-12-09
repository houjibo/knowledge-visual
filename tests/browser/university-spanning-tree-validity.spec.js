const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL
  ? new URL('math/uni/discrete-math.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href
  : '/math/uni/discrete-math.html';
const counterexample=['A—B','A—C','B—D','C—D','D—E','E—G'];
const choice=(page,name)=>page.getByRole('checkbox',{name:new RegExp(`^${name}（`)});
async function openTree(page,url=topic){
  await page.goto(url);
  await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();
  await page.getByRole('button',{name:'加载带权图',exact:true}).click();
}
async function selectCounterexample(page){for(const name of counterexample)await choice(page,name).check();}
async function expectRejected(page){
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','false');
  await expect(page.locator('#treeVerdict')).toContainText('存在环');
  await expect(page.locator('#treeVerdict')).toContainText('2 个连通分量');
  await expect(page.locator('#infoBar')).toContainText('存在环');
  await expect(page.locator('#infoBar')).toContainText('2 个连通分量');
  await expect(page.locator('#treeDiagnostics')).toContainText('分量 2：F');
}

test('six edges with a cycle and isolated F cannot be a spanning tree',async({page})=>{
  await openTree(page);await selectCounterexample(page);await expectRejected(page);
  await expect(page.locator('#treeVerdict')).toContainText('6 / 6');
  await expect(page.locator('#infoBar')).toContainText('总权重 18');
  await expect(page.locator('#treeChoices input:checked')).toHaveCount(6);
});

test('repair becomes a tree; adding a cycle and deleting a bridge revoke success',async({page})=>{
  await openTree(page);await selectCounterexample(page);
  await choice(page,'C—D').uncheck();await choice(page,'C—F').check();
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','true');
  await expect(page.locator('#infoBar')).toContainText('全部顶点连通且无环');
  await expect(page.locator('#infoBar')).toContainText('总权重 17');
  await choice(page,'C—D').check();
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','false');
  await expect(page.locator('#treeVerdict')).toContainText('存在环');
  await choice(page,'C—D').uncheck();await choice(page,'C—F').uncheck();
  await expect(page.locator('#treeVerdict')).toContainText('当前无环');
  await expect(page.locator('#treeVerdict')).toContainText('2 个连通分量');
  await page.getByRole('button',{name:'清除树边',exact:true}).click();
  await expect(page.locator('#treeChoices input:checked')).toHaveCount(0);
  await expect(page.locator('#treeVerdict')).toContainText('7 个连通分量');
  await expect(page.getByRole('button',{name:'清除树边',exact:true})).toBeFocused();
});

test('canvas clicks and accessible selection stay synchronized',async({page})=>{
  await openTree(page);
  const canvas=page.locator('#cv');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();
  for(const [x,y] of [[360,120],[150,210],[450,200],[240,290],[480,290],[560,390]])await page.mouse.click(box.x+x*box.width/720,box.y+y*box.height/600);
  await expectRejected(page);await expect(page.locator('#treeChoices input:checked')).toHaveCount(6);
  await choice(page,'C—D').uncheck();await choice(page,'C—F').check();
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','true');
});

test('keyboard entry and checkbox changes retain focus and matching state',async({page})=>{
  await page.goto(topic);
  const tab=page.getByRole('button',{name:'🌲 树与生成树',exact:true});await tab.focus();await page.keyboard.press('Enter');
  const load=page.getByRole('button',{name:'加载带权图',exact:true});await load.focus();await page.keyboard.press('Space');
  await expect(load).toBeFocused();
  for(const name of counterexample){const input=choice(page,name);await input.focus();await page.keyboard.press('Space');await expect(input).toBeFocused();await expect(input).toBeChecked();}
  await expectRejected(page);
  await page.keyboard.press('Space');await expect(choice(page,'E—G')).toBeFocused();await expect(choice(page,'E—G')).not.toBeChecked();
});

test('native edge controls also respond to actual touch in the mobile project',async({page,isMobile})=>{
  await openTree(page);
  for(const name of counterexample){
    const input=choice(page,name);
    if(isMobile)await input.tap();else await input.click();
    await expect(input).toBeChecked();
  }
  await expectRejected(page);
  const clear=page.getByRole('button',{name:'清除树边',exact:true});
  if(isMobile)await clear.tap();else await clear.click();
  await expect(page.locator('#treeChoices input:checked')).toHaveCount(0);
  await expect(page.locator('#treeVerdict')).toContainText('7 个连通分量');
});

test('320px selection is readable and does not overflow the viewport',async({page})=>{
  await page.setViewportSize({width:320,height:900});await openTree(page);await selectCounterexample(page);await expectRejected(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await choice(page,'C—D').uncheck();await choice(page,'C—F').check();
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','true');
});

test('empty, single vertex and disconnected two vertices use the full vertex set',async({page})=>{
  await page.goto(topic);await page.locator('[data-preset="clear"]').click();
  await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();
  await expect(page.locator('#treeVerdict')).toContainText('至少一个顶点');
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','false');
  for(let count=1;count<=2;count++){
    await page.locator('.tab[data-mode="explore"]').click();
    const canvas=page.locator('#cv');await canvas.scrollIntoViewIfNeeded();const box=await canvas.boundingBox();
    await page.mouse.click(box.x+box.width*count/3,box.y+box.height/2);
    await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();
    await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid',String(count===1));
    await expect(page.locator('#treeDiagnostics li')).toHaveCount(count);
  }
});

test('a different graph cannot reuse the previous success and other modes remain reachable',async({page})=>{
  await openTree(page);await selectCounterexample(page);await choice(page,'C—D').uncheck();await choice(page,'C—F').check();
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','true');
  await page.locator('.tab[data-mode="hamilton"]').click();await page.locator('#hamPresetK5').click();
  await page.getByRole('button',{name:'🌲 树与生成树',exact:true}).click();
  await expect(page.locator('#treeVerdict')).toContainText('选边已失效');
  await expect(page.locator('#treeVerdict')).toHaveAttribute('data-valid','false');
  await page.getByRole('button',{name:'清除树边',exact:true}).click();
  await expect(page.locator('#treeVerdict')).toContainText('5 个连通分量');
  for(const mode of ['euler','bfs','quiz','explore']){
    await page.locator(`.tab[data-mode="${mode}"]`).click();await expect(page.locator('#panelTitle')).not.toHaveText('🌲 树与生成树');
  }
});

test('file opening loads the pure model and rejects the original counterexample',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'文件直开只核本地');
  await openTree(page,pathToFileURL(resolve(__dirname,'../../math/uni/discrete-math.html')).href);
  await selectCounterexample(page);await expectRejected(page);
});

test('built project subpath includes the model and corrected behavior',async({page},testInfo)=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'发布包构建只核本地');
  test.skip(testInfo.project.name!=='desktop','发布包单次桌面检查');
  const release=await startReleaseServer();
  try{await openTree(page,new URL('math/uni/discrete-math.html',release.base).href);await selectCounterexample(page);await expectRejected(page);}
  finally{await release.close();}
});
