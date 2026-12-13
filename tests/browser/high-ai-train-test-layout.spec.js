const {test,expect}=require('@playwright/test');
const path='ai/high/train-test-generalization.html';
const url=()=>process.env.KV_PUBLISHED_BASE_URL ? new URL(path,process.env.KV_PUBLISHED_BASE_URL).href : '/'+path;
async function labels(page){return page.locator('#dataset-plot').evaluate(svg=>{const frame=svg.getBoundingClientRect();return {frame:{left:frame.left,right:frame.right,top:frame.top,bottom:frame.bottom},text:[...svg.querySelectorAll('text')].map(t=>{const r=t.getBoundingClientRect();return {value:t.textContent,left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height};}),viewport:innerWidth,root:document.documentElement.scrollWidth};});}
test('四个宽度DPR2下两行样本与每个图形标签可读且图内无横向截断',async({browser,baseURL})=>{
 for(const width of [320,375,768,1280]){
  const context=await browser.newContext({baseURL,viewport:{width,height:800},deviceScaleFactor:2,isMobile:width<=375,hasTouch:width<=375});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url());
  await expect(page.locator('#dataset-plot')).toHaveAccessibleName(/^训练集和留出测试集样本及分类阈值/);
  for(const value of [8,2,14]){
   const slider=page.getByRole('slider',{name:/分类阈值/});await slider.focus();await slider.press('Home');for(let i=2;i<value;i++)await slider.press('ArrowRight');
   const d=await labels(page);expect(d.root).toBe(width);expect(d.text.length).toBeGreaterThan(20);
   for(const t of d.text){expect(t.height,`${width}px/${value}: ${t.value}`).toBeGreaterThanOrEqual(10);expect(t.left,`${width}px/${value}: ${t.value}`).toBeGreaterThanOrEqual(d.frame.left-.5);expect(t.right,`${width}px/${value}: ${t.value}`).toBeLessThanOrEqual(d.frame.right+.5);expect(t.top).toBeGreaterThanOrEqual(d.frame.top-.5);expect(t.bottom).toBeLessThanOrEqual(d.frame.bottom+.5);}
  }
  expect(errors).toEqual([]);await context.close();
 }
});
test('轴名与末端14分行，查看和订正阈值时两组给定样本及警示保留',async({page})=>{
 await page.goto(url());const tick=()=>page.locator('#plot-axis text').filter({hasText:/^14$/});const name=page.locator('#plot-axis text').filter({hasText:/^特征分值$/});
 const a=await tick().boundingBox(),b=await name.boundingBox();expect(b.y).toBeGreaterThanOrEqual(a.y+a.height+6);
 await expect(page.locator('#training-results li')).toHaveCount(8);await expect(page.locator('#test-results')).toBeHidden();await expect(page.locator('#plot-test text')).toHaveText(['?','?','?','?']);
 await expect(page.locator('#training-count')).toHaveText('正确 8 / 8');await page.getByRole('button',{name:'查看留出测试结果'}).click();await expect(page.locator('#test-count')).toHaveText('正确 2 / 4');await expect(page.locator('#test-results li')).toHaveCount(4);await expect(page.locator('#plot-test text')).toHaveText(['3','8','7','11']);
 const slider=page.getByRole('slider',{name:/分类阈值/});await slider.focus();await slider.press('ArrowLeft');await expect(slider).toHaveValue('7');await expect(page.locator('#training-count')).toHaveText('正确 7 / 8');await expect(page.locator('#test-count')).toHaveText('正确 3 / 4');await expect(page.locator('#test-warning')).toBeVisible();
 await page.getByRole('button',{name:'恢复初始阈值'}).click();await expect(slider).toHaveValue('8');await expect(page.locator('#test-count')).toHaveText('正确 2 / 4');await expect(page.locator('#test-warning')).toBeVisible();
 const scores=[[1,2,5,7,9,10,12,14],[3,8,7,11]];
 for(const [row,id] of ['plot-training','plot-test'].entries()){
  const positions=await page.locator('#'+id).evaluate(g=>[...g.querySelectorAll('circle,rect')].map(s=>s.tagName==='circle'?+s.getAttribute('cx'):+s.getAttribute('x')+(+s.getAttribute('width'))/2));
  const axis=await page.locator('#plot-axis text').evaluateAll(nodes=>Object.fromEntries(nodes.filter(n=>/^\d+$/.test(n.textContent)).map(n=>[n.textContent,+n.getAttribute('x')])));
  for(let i=0;i<scores[row].length;i++)expect(positions[i]).toBeCloseTo(axis['0']+(axis['14']-axis['0'])*scores[row][i]/14,6);
 }
 for(const button of await page.locator('.button-row button').all())expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
});
