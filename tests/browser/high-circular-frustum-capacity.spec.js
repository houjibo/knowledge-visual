const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/solid-geometry.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/solid-geometry.html';
const defaults={capacity:(875*Math.PI).toFixed(3),area:((125+75*Math.sqrt(10))*Math.PI).toFixed(3),dimensions:'inner',method:'difference',areaBasis:'lateral-both',volumeUnit:'mL',areaUnit:'cm2',assumption:'thin-wall'};
async function settle(page){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
async function enter(page){await page.goto(topic);await page.locator('[data-shape="circularFrustum"]').click();await settle(page);}
async function mode(page,key){await page.locator('.tab[data-mode="'+key+'"]').click();await settle(page);}
async function param(page,key,value){await page.locator('#solid-param-'+key).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},value);await settle(page);}
async function fill(page,values=defaults){for(const [key,value]of Object.entries(values)){const input=page.locator('#circular-answer-'+key);if(['capacity','area'].includes(key))await input.fill(value);else await input.selectOption(value);}}
async function closure(page,value){await page.locator('#circular-closure').selectOption(value);await settle(page);}
async function frame(page){return page.evaluate(()=>window.circularFrame);}
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,keys=['clearRect','beginPath','moveTo','lineTo','closePath','arc','fill','stroke'],old=Object.fromEntries(keys.map(k=>[k,proto[k]]));
  proto.clearRect=function(...args){if(this.canvas.id==='cv')window.circularFrame={fills:[],strokes:[]};return old.clearRect.apply(this,args);};
  proto.beginPath=function(...args){if(this.canvas.id==='cv')this.circularPath=[];return old.beginPath.apply(this,args);};
  for(const key of ['moveTo','lineTo','closePath','arc'])proto[key]=function(...args){if(this.canvas.id==='cv')(this.circularPath||(this.circularPath=[])).push({op:key,args});return old[key].apply(this,args);};
  for(const key of ['fill','stroke'])proto[key]=function(...args){
   if(this.canvas.id==='cv'){
    const arcs=(this.circularPath||[]).filter(p=>p.op==='arc'),probe={};
    if(key==='fill'&&arcs.length===2){const [outer,inner]=arcs.map(p=>p.args),a=(outer[3]+outer[4])/2;probe.center=this.isPointInPath(outer[0],outer[1]);probe.band=this.isPointInPath(outer[0]+(outer[2]+inner[2])/2*Math.cos(a),outer[1]+(outer[2]+inner[2])/2*Math.sin(a));probe.hole=this.isPointInPath(outer[0]+inner[2]/2*Math.cos(a),outer[1]+inner[2]/2*Math.sin(a));}
    window.circularFrame[key==='fill'?'fills':'strokes'].push({path:(this.circularPath||[]).slice(),alpha:this.globalAlpha,dash:this.getLineDash(),probe});
   }
   return old[key].apply(this,args);
  };
 });
});
test('先算后揭示、内尺寸/体积差/两种单位与薄壁假设分别核对',async({page})=>{
 await enter(page);await page.evaluate(()=>PageProgress.markDone('complex-numbers'));const progress=await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'));
 await expect(page.locator('#solid-area')).toHaveText('先自算');await expect(page.locator('#solid-volume')).toHaveText('先自算');await expect(page.locator('#circular-reference')).toBeHidden();await expect(page.locator('#circular-dimensions')).toContainText('上内半径 10cm，下内半径 5cm，内高 15cm');
 await page.locator('#circular-check').click();await expect(page.locator('#circular-answer-capacity')).toBeFocused();await expect(page.locator('#circular-reference')).toBeHidden();
 await fill(page,{...defaults,dimensions:'outer',method:'average',volumeUnit:'cm2',areaUnit:'cm3',assumption:'exact'});await page.locator('#circular-check').click();for(const text of ['容量采用的尺寸：请核对','容量的体积式：请核对','容量单位：请核对','面积单位：请核对','面积估计的假设：请核对'])await expect(page.locator('#circular-feedback')).toContainText(text);
 await fill(page);await page.locator('#circular-check').click();await expect(page.locator('#circular-feedback')).toContainText('本次数值、依据与单位相符');await expect(page.locator('#circular-reference')).toContainText('2748.894');await expect(page.locator('#solid-volume')).toHaveText('2.749');await expect(page.locator('#solid-area')).toHaveText('11.378');expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(progress);
});
test('开口实际移除上盖/不改容量，参数变化失效，非默认独立自算',async({page})=>{
 await enter(page);const closed=await frame(page);expect(closed.fills).toHaveLength(34);expect(closed.fills.filter(f=>f.path.filter(p=>['moveTo','lineTo'].includes(p.op)).length===32)).toHaveLength(2);
 await fill(page);await page.locator('#circular-check').click();await closure(page,'open');const open=await frame(page);expect(open.fills).toHaveLength(33);const caps=open.fills.filter(f=>f.path.filter(p=>['moveTo','lineTo'].includes(p.op)).length===32);expect(caps).toHaveLength(1);
 const project=([x,y,z])=>{const ry=Math.PI,rx=.8,X=x*Math.cos(ry)+z*Math.sin(ry),Z=-x*Math.sin(ry)+z*Math.cos(ry),Y=y*Math.cos(rx)-Z*Math.sin(rx),ZZ=y*Math.sin(rx)+Z*Math.cos(rx);return[360+600*X/(ZZ+6),300-600*Y/(ZZ+6)];};
 const point=project([.5*Math.cos(31*2*Math.PI/32),.5*Math.sin(31*2*Math.PI/32),-.75]),actual=caps[0].path.find(p=>p.op==='moveTo').args;expect(actual[0]).toBeCloseTo(point[0],8);expect(actual[1]).toBeCloseTo(point[1],8);
 await expect(page.locator('#solid-area')).toHaveText('先自算');await expect(page.locator('#circular-reference')).toBeHidden();await expect(page.locator('#circular-feedback')).toContainText('封口已变化');
 const values={...defaults,area:((25+75*Math.sqrt(10))*Math.PI).toFixed(3)};await fill(page,values);await page.locator('#circular-check').click();await expect(page.locator('#circular-feedback')).toContainText('面积保留的表面：请核对');await page.locator('#circular-answer-areaBasis').selectOption('lateral-small');await page.locator('#circular-check').click();await expect(page.locator('#solid-volume')).toHaveText('2.749');await expect(page.locator('#solid-area')).toHaveText('8.236');
 await param(page,'q',.9);await param(page,'h',.5);await expect(page.locator('#circular-reference')).toBeHidden();await expect(page.locator('#circular-answer-capacity')).toHaveValue(defaults.capacity);await expect(page.locator('#circular-answer-areaBasis')).not.toHaveAttribute('aria-invalid','true');
 const changed={...defaults,capacity:(Math.PI*5*(100+4*9.5**2+81)/6).toFixed(3),area:(Math.PI*(19*Math.sqrt(26)+81)).toFixed(3),areaBasis:'lateral-small'};await fill(page,changed);await page.locator('#circular-check').click();await expect(page.locator('#circular-feedback')).toContainText('本次数值、依据与单位相符');
});
test('实际三视图同尺度上下宽、俯视开口下底虚线',async({page})=>{
 await enter(page);await mode(page,'threeview');const closed=await frame(page),polygons=closed.fills.filter(f=>!f.path.some(p=>p.op==='arc')).map(f=>f.path.filter(p=>['moveTo','lineTo'].includes(p.op)).map(p=>p.args));
 const sort=a=>a.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);expect(sort(polygons[0])).toEqual(sort([[148,208],[220,208],[256,100],[112,100]]));expect(sort(polygons[1])).toEqual(sort([[500,208],[572,208],[608,100],[464,100]]));
 expect(closed.fills.some(f=>f.path.some(p=>p.op==='arc'&&p.args[0]===184&&p.args[1]===446&&p.args[2]===72))).toBe(true);expect(closed.strokes.some(f=>f.path.some(p=>p.op==='arc'&&p.args[2]===36))).toBe(false);
 await closure(page,'open');const open=await frame(page);expect(open.strokes.some(f=>f.dash.join(',')==='4,4'&&f.path.some(p=>p.op==='arc'&&p.args[0]===184&&p.args[1]===446&&p.args[2]===36))).toBe(true);
});
test('真实环扇两弧/内洞/底圆与进度，极值展开完整不重叠',async({page})=>{
 await enter(page);await mode(page,'unfold');const initial=await frame(page);expect(initial.fills).toHaveLength(3);const band=initial.fills[0],arcs=band.path.filter(p=>p.op==='arc').map(p=>p.args);expect(arcs).toHaveLength(2);expect(arcs[0][2]/arcs[1][2]).toBeCloseTo(2,8);expect(arcs[0][4]-arcs[0][3]).toBeCloseTo(2*Math.PI/Math.sqrt(10),8);expect(arcs[1][5]).toBe(true);expect(band.probe).toEqual({center:false,band:true,hole:false});
 await page.locator('#solid-net-progress').fill('25');await settle(page);const partial=await frame(page);expect(partial.fills).toHaveLength(2);expect(partial.fills[0].path).toEqual(band.path);expect(partial.fills[1].alpha).toBe(.5);
 await page.locator('#solid-net-progress').fill('100');await closure(page,'open');expect((await frame(page)).fills).toHaveLength(2);await expect(page.locator('#solid-net-detail')).toContainText('外弧2πR');await expect(page.locator('#solid-net-detail')).toContainText('上开口仅保留下底小圆');
 for(const R of [.5,1.5])for(const q of [.1,.9])for(const h of [.5,3]){await param(page,'R',R);await param(page,'q',q);await param(page,'h',h);const f=await frame(page);expect(f.fills[0].probe).toEqual({center:false,band:true,hole:false});for(const fill of f.fills)for(const p of fill.path.filter(p=>p.op==='arc')){const [x,y,r,a,b]=p.args;for(let i=0;i<=32;i++){const angle=a+(b-a)*i/32,px=x+r*Math.cos(angle),py=y+r*Math.sin(angle);expect(px).toBeGreaterThanOrEqual(59.999);expect(px).toBeLessThanOrEqual(660.001);expect(py).toBeGreaterThanOrEqual(59.999);expect(py).toBeLessThanOrEqual(540.001);}}}
});
test('320px键盘/暂停复位、跨模式保持、图体切换答案隔离与首次片段',async({page})=>{
 await page.setViewportSize({width:320,height:740});await enter(page);await page.evaluate(()=>PageProgress.markDone('complex-numbers'));const progress=await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'));const R=page.getByLabel('上底大半径 R',{exact:true});await R.focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await expect(R).toHaveValue('0.6');expect(await R.evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');
 await fill(page);await closure(page,'open');for(const key of ['threeview','unfold','explore']){await mode(page,key);await expect(page.locator('#solid-param-R')).toHaveValue('0.6');await expect(page.locator('#circular-closure')).toHaveValue('open');await expect(page.locator('#circular-answer-capacity')).toHaveValue(defaults.capacity);}
 await page.locator('#btnAutoRot').click();await page.waitForTimeout(80);await page.locator('#btnAutoRot').click();await settle(page);const stopped=await page.locator('#cv').evaluate(c=>c.toDataURL());await page.waitForTimeout(80);expect(await page.locator('#cv').evaluate(c=>c.toDataURL())).toBe(stopped);await page.locator('#solid-reset-view').click();await expect(page.locator('#solid-param-R')).toHaveValue('0.6');await expect(page.locator('#circular-closure')).toHaveValue('open');
 await page.locator('a[href="#circular-task"]').click();await page.locator('#circular-reveal').focus();await page.keyboard.press('Enter');await expect(page.locator('#circular-reference')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);const box=await page.locator('#cv').boundingBox();expect(Math.abs(box.width-box.height*720/600)).toBeLessThan(.05);
 await page.locator('[data-shape="squareFrustum"]').click();await expect(page.locator('#frustum-answer-volume')).toHaveValue('');await page.locator('#frustum-reveal').click();await expect(page.locator('#solid-volume')).toHaveText('7.000');await page.locator('[data-shape="circularFrustum"]').click();await expect(page.locator('#circular-answer-capacity')).toHaveValue('');await expect(page.locator('#circular-closure')).toHaveValue('closed');
 await page.goto('about:blank');await page.goto(topic+'#circular-task');await expect(page.locator('[data-shape="circularFrustum"]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#circular-title')).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(progress);await page.screenshot({path:`/tmp/kv-circular-320-${test.info().project.name}.png`,fullPage:true,animations:'disabled'});
});
test('文件直开与发布子路径，原七图体/四模式可用',async({page})=>{
 test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地兼容情境');const file=pathToFileURL(resolve(__dirname,'../../math/high/solid-geometry.html')).href;await page.goto(file+'#circular-task');await expect(page.locator('#circular-title')).toBeVisible();await fill(page);await page.locator('#circular-check').click();await expect(page.locator('#solid-volume')).toHaveText('2.749');const server=await startReleaseServer();try{await page.goto(server.origin+'/knowledge-visual/math/high/solid-geometry.html#circular-task');await expect(page.locator('[data-shape]')).toHaveCount(8);await expect(page.locator('.tab')).toHaveCount(4);await closure(page,'open');await page.locator('#circular-reveal').click();await expect(page.locator('#solid-area')).toHaveText('8.236');}finally{await server.close();}
});
test('自算资源未就绪有反馈，原图体与练习仍能操作',async({page})=>{
 await page.route('**/assets/circular-frustum-lab.js',route=>route.abort());await enter(page);await expect(page.locator('#circular-task [role="alert"]')).toContainText('圆台自算资源未就绪');await mode(page,'threeview');await expect(page.locator('#cv')).toBeVisible();await page.locator('[data-shape="prism"]').click();await expect(page.locator('#solid-volume')).toHaveText('0.998');await mode(page,'quiz');await page.locator('[data-idx="2"]').click();await expect(page.locator('.quiz-score')).toContainText('1/10');
});
