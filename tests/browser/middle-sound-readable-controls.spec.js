const {test,expect}=require('@playwright/test');
const path='physics/middle/sound.html';
const url=()=>process.env.KV_PUBLISHED_BASE_URL?new URL(path,process.env.KV_PUBLISHED_BASE_URL).href:'/'+path;
async function canvasDiagnostic(page){return page.evaluate(()=>{const c=document.getElementById('cv'),r=c.getBoundingClientRect();return {width:r.width,height:r.height,items:(window.__kvSoundPaint||[]).filter(t=>/[\p{L}\p{N}]/u.test(t.text)).map(t=>({...t,left:t.left*r.width/c.width,right:t.right*r.width/c.width,top:t.top*r.height/c.height,bottom:t.bottom*r.height/c.height,height:(t.bottom-t.top)*r.height/c.height}))};});}
test('画布文本诊断：四宽DPR2下三模式字形可读且在图框内',async({browser,baseURL})=>{
 const measurements=[];
 for(const width of [320,375,768,1280]){
  const c=await browser.newContext({baseURL,viewport:{width,height:800},deviceScaleFactor:2,reducedMotion:'reduce'}),p=await c.newPage();
  await p.addInitScript(()=>{const a=CanvasRenderingContext2D.prototype,clear=a.clearRect,fill=a.fillText;a.clearRect=function(...args){if(this.canvas.id==='cv')window.__kvSoundPaint=[];return clear.apply(this,args);};a.fillText=function(text,x,y,...args){if(this.canvas.id==='cv'){const m=this.measureText(String(text)),offset=this.textAlign==='center'?m.width/2:['right','end'].includes(this.textAlign)?m.width:0;(window.__kvSoundPaint||=[]).push({text:String(text),font:this.font,left:x-offset,right:x-offset+m.width,top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent});}return fill.call(this,text,x,y,...args);};});
  await p.goto(url());
  for(const tab of ['vibration','speed','tone']){
   await p.locator('[data-tab="'+tab+'"]').click();
   if(tab==='speed'){await p.locator('#distSlider').focus();await p.locator('#distSlider').press('End');await p.locator('#tempSlider').focus();await p.locator('#tempSlider').press('Home');}
   if(tab==='tone'){await p.locator('#freqSlider').focus();await p.locator('#freqSlider').press('End');await p.locator('#ampSlider').focus();await p.locator('#ampSlider').press('End');}
   const variants=tab==='vibration'?['air','water','solid','vacuum']:tab==='tone'?['sine','square','saw']:['given'];
   for(const variant of variants){
    if(tab==='vibration'){await p.locator('[data-medium="'+variant+'"]').click();await p.locator('#drumStrike').click();}
    if(tab==='tone')await p.locator('[data-wave="'+variant+'"]').click();
   await p.waitForTimeout(60);const d=await canvasDiagnostic(p);measurements.push({width,tab,variant,...d});expect(d.items.length).toBeGreaterThan(1);
   for(let i=0;i<d.items.length;i++)for(let j=i+1;j<d.items.length;j++){const a=d.items[i],b=d.items[j],x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);expect(x>1&&y>1,`${width}/${tab} overlaps: ${a.text} / ${b.text}`).toBe(false);}
   for(const t of d.items){expect(t.height,`${width}/${tab}: ${t.text}`).toBeGreaterThanOrEqual(10);expect(t.left,`${width}/${tab}: ${t.text}`).toBeGreaterThanOrEqual(-.5);expect(t.right,`${width}/${tab}: ${t.text}`).toBeLessThanOrEqual(d.width+.5);expect(t.top).toBeGreaterThanOrEqual(-.5);expect(t.bottom).toBeLessThanOrEqual(d.height+.5);}
   }
  }
  await c.close();
 }
 await test.info().attach('canvas-text-metrics',{body:Buffer.from(JSON.stringify(measurements)),contentType:'application/json'});
});
test('四宽参数行、数值与操作目标完整保留在面板内',async({page})=>{
 for(const width of [320,375,768,1280]){
  await page.setViewportSize({width,height:800});await page.goto(url());
  for(const tab of ['speed','tone']){
   await page.locator('[data-tab="'+tab+'"]').click();const d=await page.locator('.panel').evaluate(panel=>{const r=panel.getBoundingClientRect();return {client:panel.clientWidth,scroll:panel.scrollWidth,left:r.left,right:r.right,root:document.documentElement.scrollWidth,viewport:innerWidth,items:[...panel.querySelectorAll('.section.active .slider-row label,.section.active .slider-row input,.section.active .slider-row .val')].map(e=>{const b=e.getBoundingClientRect();return {tag:e.tagName,left:b.left,right:b.right,height:b.height};})};});
   await page.locator('.section.active h3').evaluate(e=>e.scrollIntoView({block:'start'}));const nav=await page.locator('.kv-nav').boundingBox(),heading=await page.locator('.section.active h3').boundingBox();const overlapX=Math.min(nav.x+nav.width,heading.x+heading.width)-Math.max(nav.x,heading.x),overlapY=Math.min(nav.y+nav.height,heading.y+heading.height)-Math.max(nav.y,heading.y);expect(overlapX>1&&overlapY>1,`${width}/${tab}: navigation covers heading`).toBe(false);
   expect(d.root).toBe(width);expect(d.scroll,`${width}/${tab} inner panel`).toBeLessThanOrEqual(d.client+1);expect(d.items.length).toBe(6);
   for(const item of d.items){expect(item.left).toBeGreaterThanOrEqual(d.left);expect(item.right).toBeLessThanOrEqual(d.right);if(item.tag==='INPUT')expect(item.height).toBeGreaterThanOrEqual(44);}
   for(const button of await page.locator('.section.active button').all())expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
 }
});
test('键盘敲鼓、介质反馈与图形名称不代替五题完成',async({page})=>{
 await page.goto(url());const image=page.locator('#cv'),strike=page.getByRole('button',{name:'敲击一次鼓面',exact:true});await expect(image).toHaveAttribute('role','img');await expect(image).toHaveAccessibleName(/声/);await strike.focus();await strike.press('Space');await expect(page.locator('#vibrationStatus')).toContainText('空气');await expect(page.locator('#vibrationStatus')).toContainText('振动');
 expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();const vacuum=page.locator('[data-medium="vacuum"]');await vacuum.focus();await vacuum.press('Enter');await strike.focus();await strike.press('Enter');await expect(page.locator('#vibrationStatus')).toContainText('真空');await expect(page.locator('#vibrationStatus')).toContainText('不传声');
 await page.locator('[data-tab="speed"]').click();await expect(strike).toBeHidden();await expect(image).toHaveAccessibleName(/回声/);await page.locator('[data-tab="tone"]').click();await expect(image).toHaveAccessibleName(/波形/);expect(await page.evaluate(()=>localStorage.getItem('kv-physics-middle-progress'))).toBeNull();
});
test('改参、切换与缩放保留同一回声和波形模型的反馈',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url());await page.locator('[data-tab="speed"]').click();await page.locator('#distSlider').focus();await page.locator('#distSlider').press('End');await page.locator('#tempSlider').focus();await page.locator('#tempSlider').press('Home');await expect(page.locator('#echoStatus')).toContainText('3.08 秒');
 await page.locator('[data-tab="tone"]').click();await page.locator('#freqSlider').focus();await page.locator('#freqSlider').press('End');await page.locator('#ampSlider').focus();await page.locator('#ampSlider').press('End');await expect(page.locator('#toneSummary')).toContainText('0.34 m');await expect(page.locator('#toneMotion')).toHaveText('播放波形');
 await page.setViewportSize({width:320,height:800});await page.locator('[data-tab="speed"]').click();await expect(page.locator('#distSlider')).toHaveValue('500');await expect(page.locator('#tempSlider')).toHaveValue('-10');await page.locator('#echoStart').click();await page.locator('#echoStep').click();await page.locator('#echoStep').click();await expect(page.locator('#echoStatus')).toContainText('声波已返回');
 await page.locator('[data-tab="tone"]').click();await expect(page.locator('#freqSlider')).toHaveValue('1000');await expect(page.locator('#ampSlider')).toHaveValue('100');await expect(page.locator('#toneSummary')).toContainText('0.34 m');
});
