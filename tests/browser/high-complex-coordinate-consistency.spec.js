const {test,expect}=require('@playwright/test');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/complex-numbers.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/complex-numbers.html';
async function input(page,id,value){await page.locator('#'+id).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},value);}
async function plane(page,a,b){await page.locator('[data-mode="plane"]').click();await input(page,'sl-a',a);await input(page,'sl-b',b);}
async function frame(page){return page.evaluate(()=>window.coordinateFrame);}
test.beforeEach(async({page})=>{await page.addInitScript(()=>{
 const p=CanvasRenderingContext2D.prototype;
 const original=Object.fromEntries(['clearRect','beginPath','moveTo','lineTo','arc','fillText','stroke'].map(key=>[key,p[key]]));
 p.clearRect=function(...args){if(this.canvas.id==='complexCanvas')window.coordinateFrame={arcs:[],texts:[],strokes:[]};return original.clearRect.apply(this,args);};
 p.beginPath=function(...args){if(this.canvas.id==='complexCanvas')this.coordinatePath=[];return original.beginPath.apply(this,args);};
 for(const key of ['moveTo','lineTo','arc'])p[key]=function(...args){if(this.canvas.id==='complexCanvas'){(this.coordinatePath||(this.coordinatePath=[])).push({op:key,args});if(key==='arc')window.coordinateFrame.arcs.push(args);}return original[key].apply(this,args);};
 p.stroke=function(...args){if(this.canvas.id==='complexCanvas')window.coordinateFrame.strokes.push({style:this.strokeStyle,path:(this.coordinatePath||[]).slice()});return original.stroke.apply(this,args);};
 p.fillText=function(value,x,y,...args){if(this.canvas.id==='complexCanvas')window.coordinateFrame.texts.push({value:String(value),x,y,width:this.measureText(String(value)).width});return original.fillText.call(this,value,x,y,...args);};
});});
test('半步、负数与共轭标签贴实际点位，整数格式保持',async({page})=>{
 await page.goto(topic);await plane(page,1.5,.5);await expect(page.locator('#complex-coordinate-readout')).toContainText('z = 1.5+0.5i；共轭 = 1.5−0.5i');await expect.poll(async()=>(await frame(page)).texts.map(t=>t.value)).toContain('z₁ = 1.5+0.5i');const f=await frame(page);const point=f.arcs.find(a=>a[2]===6),conjugate=f.arcs.find(a=>a[2]===5);expect(point.slice(0,2)).toEqual([425,225]);expect(conjugate.slice(0,2)).toEqual([425,275]);
 await plane(page,-1.5,-.5);await expect(page.locator('#complex-coordinate-readout')).toContainText('z = -1.5−0.5i；共轭 = -1.5+0.5i');await page.locator('#btnReset').click();await expect(page.locator('#complex-coordinate-readout')).toContainText('z = 2+1i');
});
test('±5和半步跨模式不被原生控件舍整/夹值，加法结果有统一视窗',async({page})=>{
 await page.goto(topic);for(const [a,b]of [[1.5,.5],[5,-5],[-5,5]]){await plane(page,a,b);await page.locator('[data-mode="ops"]').click();await expect(page.locator('#sl-z1a')).toHaveValue(String(a));await expect(page.locator('#v-z1a')).toHaveText(String(a));await expect(page.locator('#sl-z1b')).toHaveValue(String(b));await expect(page.locator('#sl-z1b')).toHaveAttribute('step','0.5');await page.locator('[data-mode="plane"]').click();await expect(page.locator('#sl-a')).toHaveValue(String(a));await expect(page.locator('#sl-b')).toHaveValue(String(b));}
 await page.locator('[data-mode="ops"]').click();for(const id of ['sl-z1a','sl-z1b','sl-z2a','sl-z2b'])await input(page,id,5);await expect(page.locator('#complex-coordinate-readout')).toContainText('和 = 10+10i');await expect(page.locator('#complex-view-state')).toContainText('每格2单位');const f=await frame(page),points=f.arcs.filter(a=>a[2]===6);expect(points.at(-1)[0]).toBeCloseTo(560,8);expect(points.at(-1)[1]).toBeCloseTo(40,8);
 for(const text of f.texts.filter(t=>['z₁','z₂','z₁+z₂'].includes(t.value))){expect(text.x).toBeGreaterThanOrEqual(12);expect(text.x+text.width).toBeLessThanOrEqual(688.1);expect(text.y).toBeGreaterThanOrEqual(18);expect(text.y).toBeLessThanOrEqual(486);}
 await page.screenshot({animations:'disabled',path:`/tmp/kv-complex-sum-${test.info().project.name}.png`});
 for(const [a,b,result]of [[-5,5,'-10+10i'],[-5,-5,'-10−10i'],[5,-5,'10−10i'],[5,0,'10+0i'],[-5,0,'-10+0i']]){
  for(const [id,value]of [['sl-z1a',a],['sl-z1b',b],['sl-z2a',a],['sl-z2b',b]])await input(page,id,value);
  await expect(page.locator('#complex-coordinate-readout')).toContainText('和 = '+result);const edge=await frame(page);
  for(const point of edge.arcs.filter(p=>p[2]===6)){expect(point[0]).toBeGreaterThanOrEqual(40-1e-8);expect(point[0]).toBeLessThanOrEqual(660+1e-8);expect(point[1]).toBeGreaterThanOrEqual(40-1e-8);expect(point[1]).toBeLessThanOrEqual(460+1e-8);}
  for(const text of edge.texts.filter(t=>['z₁','z₂','z₁+z₂'].includes(t.value))){expect(text.x).toBeGreaterThanOrEqual(12);expect(text.x+text.width).toBeLessThanOrEqual(688.1);expect(text.y).toBeGreaterThanOrEqual(18);expect(text.y).toBeLessThanOrEqual(486);}
 }

});
test('大模完整旋转轨迹在视窗内且本次比例不随进度改变',async({page})=>{
 await page.goto(topic);await plane(page,5,5);await page.locator('[data-mode="rotate"]').click();await input(page,'sl-angle',180);await input(page,'sl-scale',3);await expect(page.locator('#complex-view-state')).toContainText('完整旋转/缩放轨迹固定');
 // Existing draw entry exercised at controlled animation frames; expected points independently use polar rotation.
 const samples=await page.evaluate(()=>{animating=false;const out=[];for(const direction of [-1,1]){rotateAngle=direction*Math.PI;for(const t of [0,.25,.5,.75,1]){animProgress=t;draw();out.push({t,direction,scale,frame:window.coordinateFrame,readout:document.getElementById('complex-coordinate-readout').textContent});}}return out;});
 const expectedScale=210/(Math.sqrt(50)*3);for(const s of samples){expect(s.scale).toBeCloseTo(expectedScale,10);const curve=s.frame.strokes.find(p=>p.style.replace(/\s/g,'')==='rgba(245,158,11,0.4)');expect(curve).toBeTruthy();for(const point of curve.path){const [x,y]=point.args;expect(x).toBeGreaterThanOrEqual(39.999999);expect(x).toBeLessThanOrEqual(660.000001);expect(y).toBeGreaterThanOrEqual(39.999999);expect(y).toBeLessThanOrEqual(460.000001);}const tip=s.frame.arcs.filter(a=>a[2]===6).at(-1);const angle=s.direction*Math.PI*s.t,k=1+2*s.t;expect(tip[0]).toBeCloseTo(350+(5*Math.cos(angle)-5*Math.sin(angle))*k*expectedScale,8);expect(tip[1]).toBeCloseTo(250-(5*Math.sin(angle)+5*Math.cos(angle))*k*expectedScale,8);expect(s.readout).toContain('保留1位小数');}
 await page.screenshot({animations:'disabled',path:`/tmp/kv-complex-rotate-${test.info().project.name}.png`});
});
test('320px键盘半步、可读状态与原进度保持',async({page})=>{
 await page.setViewportSize({width:320,height:740});await page.goto(topic);const before=await page.evaluate(()=>Object.entries(localStorage).filter(([k])=>/progress/i.test(k)));
 await page.getByRole('slider',{name:'实部 a',exact:true}).focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await expect(page.locator('#sl-a')).toHaveValue('-4.5');await expect(page.locator('#complex-coordinate-readout')).toContainText('-4.5+1i');await expect(page.locator('#sl-a')).toHaveCSS('outline-style','solid');
 await page.locator('[data-mode="ops"]').click();await expect(page.locator('#sl-z1a')).toHaveValue('-4.5');expect(await page.locator('#slider-area input').evaluateAll(es=>es.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1;}))).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(await page.evaluate(()=>Object.entries(localStorage).filter(([k])=>/progress/i.test(k)))).toEqual(before);const box=await page.locator('#complexCanvas').boundingBox();expect(box.width/box.height).toBeCloseTo(1.4,2);await page.locator('#complex-coordinate-readout').scrollIntoViewIfNeeded();await page.screenshot({animations:'disabled',path:`/tmp/kv-complex-320-${test.info().project.name}.png`});
});
test('文件直开与发布子路径保留半步及跨模式状态',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const server=await startReleaseServer();try{for(const url of [pathToFileURL(resolve(__dirname,'../../math/high/complex-numbers.html')).href,new URL('math/high/complex-numbers.html',server.base).href]){await page.goto(url);await plane(page,1.5,-.5);await expect(page.locator('#complex-coordinate-readout')).toContainText('1.5−0.5i');await page.locator('[data-mode="ops"]').click();await expect(page.locator('#sl-z1a')).toHaveValue('1.5');await expect(page.locator('#sl-z1b')).toHaveValue('-0.5');}}finally{await server.close();}
});
