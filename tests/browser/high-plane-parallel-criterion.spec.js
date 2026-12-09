const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/solid-geometry.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/solid-geometry.html';
const cases={standard:['11111','parallel'],middle:['11111','parallel'],tilted:['11111','parallel'],'parallel-true':['11011','parallel'],'parallel-false':['11011','intersect'],'outside-a':['01111','intersect'],'outside-b':['10111','intersect'],'outside-both':['00111','parallel'],'one-parallel':['11110','intersect'],'coincident-lines':['11011','parallel'],'bad-a':['01001','parallel'],'bad-b':['10010','parallel'],'bad-alpha':['00111','undefined'],'bad-beta':['11100','undefined'],'coincident-planes':['11100','coincident']};
const reasons={different:'different',assume:'assumption',intersection:'planeFact',aParallel:'propertyA',bParallel:'propertyB',abParallel:'transitive',contradiction:'contradiction',finish:'definition'};
const order=Object.keys(reasons);
async function enter(page){await page.goto(topic+'#plane-parallel-criterion');await expect(page.locator('#plane-parallel-criterion')).toHaveAttribute('open','');await expect(page.locator('#g2-readiness')).toContainText('已就绪');}
async function judge(page,key='standard'){const [bits,relation]=cases[key];for(const [i,k]of ['aContained','bContained','intersection','aParallel','bParallel'].entries())await page.locator('#g2-answer-'+k).selectOption(bits[i]==='1'?'yes':'no');await page.locator('#g2-answer-canApply').selectOption(bits==='11111'?'yes':'no');await page.locator('#g2-answer-relation').selectOption(relation);await page.locator('#g2-check').click();}
async function rule(page){for(const [k,v]of Object.entries({contained:'both',pair:'intersect',parallel:'both',conclusion:'parallel'}))await page.locator('#g2-rule-'+k).selectOption(v);await page.locator('#g2-rule-check').click();}
async function step(page,key,reason=reasons[key]){await page.locator('#g2-step').selectOption(key);await page.locator('#g2-reason').selectOption(reason);await page.locator('#g2-proof-submit').click();}
async function prove(page,sequence=order){for(const k of sequence)await step(page,k);}
async function checkLabels(page){
  const result=await page.locator('#g2-diagram').evaluate(svg=>{
    const scale=svg.getBoundingClientRect().width/600;
    const labels=Array.from(svg.querySelectorAll('text'),e=>({name:e.textContent,box:e.getBBox()})),errors=[];
    for(let i=0;i<labels.length;i++){
      const {name,box:a}=labels[i];
      if(!a.width||!a.height||a.x<0||a.y<0||a.x+a.width>600||a.y+a.height>440)errors.push('clipped '+name);
      for(let j=0;j<i;j++){const b=labels[j].box,w=Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));if(w*h*scale*scale>.5)errors.push('overlap '+name+'/'+labels[j].name);}
    }
    for(const leader of svg.querySelectorAll('[data-label-leader]')){
      const name=leader.dataset.labelLeader,label=labels.find(e=>e.name===name),point=Array.from(svg.querySelectorAll('circle[data-point]')).find(e=>e.dataset.point===name);
      let anchor=point?[+point.getAttribute('cx'),+point.getAttribute('cy')]:null;
      const line=svg.querySelector('#g2-line-'+(name==='c实'?'c':name));
      if(line)anchor=[(+line.getAttribute('x1')+(+line.getAttribute('x2')))/2,(+line.getAttribute('y1')+(+line.getAttribute('y2')))/2];
      const plane=svg.querySelector('#g2-plane-'+({α:'alpha',β:'beta'}[name]||'none'));
      if(plane){const ps=Array.from(plane.points);anchor=[ps.reduce((s,p)=>s+p.x,0)/ps.length,ps.reduce((s,p)=>s+p.y,0)/ps.length];}
      const x=+leader.getAttribute('x2'),y=+leader.getAttribute('y2'),b=label?.box;
      if(!anchor||Math.hypot(+leader.getAttribute('x1')-anchor[0],+leader.getAttribute('y1')-anchor[1])>1e-6)errors.push('wrong anchor '+name);
      if(!b||x<b.x-1e-6||x>b.x+b.width+1e-6||y<b.y-1e-6||y>b.y+b.height+1e-6)errors.push('wrong label '+name);
      if(leader.hasAttribute('marker-start')||leader.hasAttribute('marker-end'))errors.push('space arrow on leader '+name);
    }
    return {layout:svg.dataset.labelLayout,errors};
  });
  expect(result.layout).toBe('measured');expect(result.errors).toEqual([]);
}

test('十五组前提与实际结果分别核验，同结论错前提不得确认',async({page})=>{
  await enter(page);await page.locator('#g2-check').click();await expect(page.locator('#g2-answer-aContained')).toBeFocused();
  for(const key of Object.keys(cases)){
    await page.locator('#g2-case').selectOption(key);await judge(page,key);await expect(page.locator('#g2-feedback')).toContainText('七项判断均相符');await rule(page);if(cases[key][0]==='11111')await expect(page.locator('#g2-proof-submit')).toBeEnabled();
    else await expect(page.locator('#g2-proof-submit')).toBeDisabled();
    if(['outside-both','parallel-true'].includes(key)){await page.locator('#g2-answer-canApply').selectOption('yes');await page.locator('#g2-check').click();await expect(page.locator('#g2-answer-canApply')).toHaveAttribute('aria-invalid','true');await expect(page.locator('#g2-proof-submit')).toBeDisabled();await judge(page,key);await expect(page.locator('#g2-overall')).toContainText('缺前提不等于');}
  }
});
test('一般陈述主动核验，只一条/不同即可/平行参考线均不通过',async({page})=>{
  await enter(page);await judge(page);await rule(page);await expect(page.locator('#g2-proof-submit')).toBeEnabled();
  for(const [k,v]of [['contained','one'],['pair','parallel'],['pair','distinct'],['pair','coincident'],['parallel','one'],['parallel','eachOther'],['conclusion','coincident']]){await page.locator('#g2-rule-'+k).selectOption(v);await expect(page.locator('#g2-proof-submit')).toBeDisabled();await page.locator('#g2-rule-check').click();await expect(page.locator('#g2-rule-'+k)).toHaveAttribute('aria-invalid','true');await rule(page);}
});
test('四种八步一般反证顺序均接受，假设c不变成真实交线',async({page})=>{
  await enter(page);await judge(page);await rule(page);
  for(const first of [['different','assume'],['assume','different']])for(const middle of [['aParallel','bParallel'],['bParallel','aParallel']]){await page.locator('#g2-proof-reset').click();await prove(page,[...first,'intersection',...middle,'abParallel','contradiction','finish']);await expect(page.locator('#g2-proof-list > li')).toHaveCount(8);await expect(page.locator('#g2-overall')).toContainText('八步反证均已核对');await expect(page.locator('#g2-line-c')).toHaveCount(0);await expect(page.locator('#g2-diagram [data-point="R"]')).toHaveCount(1);await step(page,'finish');await expect(page.locator('#g2-proof-list > li')).toHaveCount(8);}
});
test('循环/倒用F2/有限坐标与缺依赖不推进，撤销移除传递依赖',async({page})=>{
  await enter(page);await judge(page);await rule(page);await step(page,'abParallel');await expect(page.locator('#g2-proof-feedback')).toContainText('先建立');
  for(const bad of ['picture','target','reverse','coordinates','oneLine']){await step(page,'finish',bad);await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);}await prove(page);
  await page.locator('[data-undo="different"]').click();await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);await expect(page.locator('#g2-proof-list')).toContainText('逻辑假设');await prove(page,order.filter(k=>k!=='assume'));await expect(page.locator('#g2-proof-list > li')).toHaveCount(8);
  await page.locator('[data-undo="aParallel"]').click();await expect(page.locator('#g2-proof-list > li')).toHaveCount(4);await expect(page.locator('#g2-proof-list')).toContainText('b∥c');await expect(page.locator('#g2-overall')).not.toContainText('八步反证均已核对');
});
test('参考/视向/折叠不作答，改答案/一般陈述/对象使相关记录失效',async({page})=>{
  await enter(page);for(const id of ['scene','rule','proof'])await page.locator('#g2-'+id+'-reference').click();await expect(page.locator('#g2-answer-aContained')).toHaveValue('');await expect(page.locator('#g2-rule-contained')).toHaveValue('');await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);await expect(page.locator('#g2-proof-submit')).toBeDisabled();await judge(page);await rule(page);await step(page,'assume');
  await page.locator('#g2-view').selectOption('second');await page.locator('#plane-parallel-criterion > summary').click();await page.locator('#g2-entry').click();await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);await expect(page.locator('#g2-answer-aContained')).toHaveValue('yes');
  await page.locator('#g2-answer-aContained').selectOption('no');await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);await expect(page.locator('#g2-proof-submit')).toBeDisabled();await judge(page);await step(page,'assume');await page.locator('#g2-rule-pair').selectOption('coincident');await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);await rule(page);await step(page,'different');
  for(const [id,value]of [['orientation','yz'],['case','middle']]){await page.locator('#g2-'+id).selectOption(value);await expect(page.locator('#g2-answer-aContained')).toHaveValue('');await expect(page.locator('#g2-rule-contained')).toHaveValue('');await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);}
});
test('尺寸草稿/取消不改变实际记录，非法尺寸不应用，新尺寸清旧确认',async({page})=>{
  await enter(page);await judge(page);await rule(page);await step(page,'assume');const signature=await page.locator('#g2-diagram').getAttribute('data-signature');
  await page.locator('#g2-l').fill('3');await expect(page.locator('#g2-check')).toBeDisabled();await expect(page.locator('#g2-proof-submit')).toBeDisabled();await expect(page.locator('#g2-diagram')).toHaveAttribute('data-signature',signature);await page.locator('#g2-cancel').click();await expect(page.locator('#g2-l')).toHaveValue('4');await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);await expect(page.locator('#g2-proof-submit')).toBeEnabled();
  for(const value of ['','2.5','5']){await page.locator('#g2-l').fill(value);await page.locator('#g2-apply').click();await expect(page.locator('#g2-draft')).toContainText('草稿未应用');await expect(page.locator('#g2-diagram')).toHaveAttribute('data-signature',signature);await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);}
  await page.locator('#g2-l').fill('2');await page.locator('#g2-apply').click();await expect(page.locator('#g2-diagram')).not.toHaveAttribute('data-signature',signature);await expect(page.locator('#g2-proof-list > li')).toHaveCount(0);await expect(page.locator('#g2-answer-aContained')).toHaveValue('');await expect(page.locator('#g2-rule-contained')).toHaveValue('');
});
test('十五构型三换轴两视向真实投影同源，R与面面交线和无定义对象分开',async({page})=>{
  await enter(page);
  for(const orientation of ['xy','yz','zx'])for(const key of Object.keys(cases))for(const view of ['first','second']){
    await page.locator('#g2-orientation').selectOption(orientation);await page.locator('#g2-case').selectOption(key);await page.locator('#g2-view').selectOption(view);
    const data=await page.locator('#g2-diagram').evaluate(svg=>{const attr=(e,ks)=>ks.map(k=>+e.getAttribute(k));return {camera:JSON.parse(svg.dataset.camera),points:Array.from(svg.querySelectorAll('circle[data-point]'),e=>({name:e.dataset.point,p:e.dataset.source.split(',').map(Number),xy:attr(e,['cx','cy'])})),lines:Array.from(svg.querySelectorAll('line[data-source-p]'),e=>({id:e.id,p:e.dataset.sourceP.split(',').map(Number),q:e.dataset.sourceQ.split(',').map(Number),xy:attr(e,['x1','y1','x2','y2'])})),planes:Array.from(svg.querySelectorAll('polygon[data-source]'),e=>({id:e.id,p:JSON.parse(e.dataset.source),xy:Array.from(e.points,p=>[p.x,p.y])})),bad:/NaN|Infinity/.test(svg.innerHTML)};});
    expect(data.bad).toBe(false);expect(data.points.some(p=>p.name==='P')).toBe(false);expect(data.points.some(p=>p.name==='R')).toBe(!['parallel-true','parallel-false','coincident-lines','bad-a','bad-b'].includes(key));
    expect(data.lines.some(p=>p.id==='g2-line-a')).toBe(key!=='bad-a');expect(data.lines.some(p=>p.id==='g2-line-b')).toBe(key!=='bad-b');expect(data.planes.some(p=>p.id==='g2-plane-alpha')).toBe(key!=='bad-alpha');expect(data.planes.some(p=>p.id==='g2-plane-beta')).toBe(key!=='bad-beta');expect(data.lines.some(p=>p.id==='g2-line-c')).toBe(['parallel-false','outside-a','outside-b','one-parallel'].includes(key));
    const camera=data.camera;for(const row of camera)expect(Math.hypot(...row)).toBeCloseTo(1,9);expect(camera[0].reduce((s,v,i)=>s+v*camera[1][i],0)).toBeCloseTo(0,9);
    const raw=p=>camera.map(row=>row.reduce((s,v,i)=>s+v*p[i],0)),A=data.points.find(p=>p.name==='A'),B=data.points.find(p=>p.name==='B'),D=data.points.find(p=>p.name==='D'),U=data.points.find(p=>p.name==='A1');let sx,sy;
    for(const pair of [[A,B],[A,D],[A,U]]){const r0=raw(pair[0].p),r1=raw(pair[1].p);if(Math.abs(r1[0]-r0[0])>.01)sx=(pair[1].xy[0]-pair[0].xy[0])/(r1[0]-r0[0]);if(Math.abs(r1[1]-r0[1])>.01)sy=(pair[1].xy[1]-pair[0].xy[1])/(r1[1]-r0[1]);}expect(sx).toBeGreaterThan(0);expect(sy).toBeCloseTo(-sx,7);const rA=raw(A.p),project=p=>{const r=raw(p);return [A.xy[0]+sx*(r[0]-rA[0]),A.xy[1]+sy*(r[1]-rA[1])];};
    for(const p of data.points)for(let i=0;i<2;i++)expect(p.xy[i]).toBeCloseTo(project(p.p)[i],5);
    for(const f of data.planes){let area=0;for(let j=0;j<f.p.length;j++){for(let i=0;i<2;i++)expect(f.xy[j][i]).toBeCloseTo(project(f.p[j])[i],3);const q=f.xy[(j+1)%f.xy.length];area+=f.xy[j][0]*q[1]-q[0]*f.xy[j][1];}expect(Math.abs(area)).toBeGreaterThan(20);}
    for(const line of data.lines){const ends=[line.p.map((v,i)=>v-.4*(line.q[i]-v)),line.q.map((v,i)=>v+.4*(v-line.p[i]))],expected=ends.flatMap(project);for(let i=0;i<4;i++)expect(line.xy[i]).toBeCloseTo(expected[i],5);expect(Math.hypot(line.xy[2]-line.xy[0],line.xy[3]-line.xy[1])).toBeGreaterThan(10);}
    await checkLabels(page);
    if(key==='outside-both')await expect(page.locator('#g2-object-note')).toContainText('相对α：不在平面内');
    if(key==='bad-alpha')await expect(page.locator('#g2-object-note')).toContainText('相对α：平面未定义');
  }
});
test('尺寸边界和片外参考点在三换轴两视向中可见，不用片边界判关系',async({page})=>{
  await page.setViewportSize({width:320,height:800});await enter(page);
  for(const key of ['standard','tilted','outside-both'])for(const value of ['2','4'])for(const orientation of ['xy','yz','zx'])for(const view of ['first','second']){
    await page.locator('#g2-case').selectOption(key);for(const dim of ['l','w','h'])await page.locator('#g2-'+dim).fill(value);await page.locator('#g2-apply').click();await page.locator('#g2-orientation').selectOption(orientation);await page.locator('#g2-view').selectOption(view);
    const ps=await page.locator('#g2-diagram circle').evaluateAll(es=>es.map(e=>[+e.getAttribute('cx'),+e.getAttribute('cy')]));for(const[x,y]of ps){expect(x).toBeGreaterThanOrEqual(45);expect(x).toBeLessThanOrEqual(555);expect(y).toBeGreaterThanOrEqual(45);expect(y).toBeLessThanOrEqual(395);}
    await checkLabels(page);
    await expect(page.locator('#g2-line-c')).toHaveCount(0);await expect(page.locator('#g2-plane-alpha')).toHaveCount(1);await expect(page.locator('#g2-plane-beta')).toHaveCount(1);
  }
});
test('320/500/900px字号、全文回看与原生键盘操作可用',async({page})=>{
  for(const width of [320,500,900]){await page.setViewportSize({width,height:800});await enter(page);await judge(page);await rule(page);await page.locator('#g2-step').selectOption('contradiction');await page.locator('#g2-reason').selectOption('contradiction');await expect(page.locator('#g2-step-selected')).toContainText('与已知a、b相交矛盾');await expect(page.locator('#g2-reason-selected')).toContainText('不同平行线无公共点');
    expect(await page.locator('body > .kv-nav').evaluate(e=>getComputedStyle(e).position)).toBe('absolute');await page.locator('#plane-parallel-criterion > summary').click();expect(await page.locator('body > .kv-nav').evaluate(e=>getComputedStyle(e).position)).toBe('fixed');await page.locator('#g2-entry').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);const font=await page.locator('#g2-diagram text').first().evaluate(e=>+e.getAttribute('font-size')*e.ownerSVGElement.getBoundingClientRect().width/600);expect(font).toBeGreaterThanOrEqual(12.9);
    await page.locator('#g2-l').focus();await page.keyboard.press('ArrowDown');await expect(page.locator('#g2-l')).toHaveValue('3');await page.keyboard.press('Tab');await page.locator('#g2-cancel').focus();expect(await page.locator('#g2-cancel').evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');await page.keyboard.press('Enter');await expect(page.locator('#g2-l')).toHaveValue('4');await page.locator('#g2-step').selectOption('assume');await page.locator('#g2-reason').selectOption('assumption');await page.locator('#g2-proof-submit').focus();await page.keyboard.press('Enter');await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);
  }
});
test('旧图体/作图/E/F/G3/应用与主题进度各自保留',async({page})=>{
  await enter(page);await page.evaluate(()=>PageProgress.markDone('complex-numbers'));const progress=await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'));await judge(page);await rule(page);await step(page,'assume');
  await page.locator('#space-incidence > summary').click();await page.locator('#incidence-task').selectOption('two');await page.locator('#incidence-case').selectOption('repeat-in');await page.locator('#incidence-premise').selectOption('no');await page.locator('#incidence-answer-contained').check();await page.locator('#incidence-check').click();await expect(page.locator('#incidence-feedback')).toContainText('均相符');
  for(const [id,ready]of [['parallel-property','parallel'],['line-plane-perpendicular-criterion','criterion'],['space-proof-application','spa']]){await page.locator('#'+id+' > summary').click();await expect(page.locator('#'+ready+'-readiness')).toContainText('已就绪');}
  await page.locator('#line-plane-parallel-criterion > summary').click();await expect(page.locator('#g1-readiness')).toContainText('已就绪');for(const k of ['outside','contained','parallel','canApply'])await page.locator('#g1-answer-'+k).selectOption('yes');await page.locator('#g1-answer-relation').selectOption('parallel');await page.locator('#g1-check').click();for(const[k,v]of Object.entries({outside:'notContained',contained:'in',pair:'parallel',conclusion:'parallel'}))await page.locator('#g1-rule-'+k).selectOption(v);await page.locator('#g1-rule-check').click();await page.locator('#g1-step').selectOption('assume');await page.locator('#g1-reason').selectOption('assumption');await page.locator('#g1-proof-submit').click();await page.locator('#parallel-step').selectOption('separate');await page.locator('#parallel-reason').selectOption('planeDefinition');await page.locator('#parallel-proof-submit').click();await expect(page.locator('#parallel-proof-status')).toContainText('1/4');
  await page.locator('#oblique-construction > summary').click();await page.locator('#oblique-angle').selectOption('45');await page.locator('#oblique-y-scale').selectOption('0.5');await page.locator('#oblique-xz-scale').selectOption('1');await page.locator('#oblique-rules-check').click();for(const [k,v]of [['dx','4'],['dy','0'],['dz','0']])await page.locator('#oblique-'+k).fill(v);await page.locator('#oblique-submit').click();const count=await page.locator('#oblique-count').textContent();
  for(const shape of ['prism','pyramid','squareFrustum','circularFrustum','compositeSilo','cylinder','cone','sphere'])await page.locator('[data-shape="'+shape+'"]').click();for(const mode of ['threeview','unfold','quiz','explore'])await page.locator('.tab[data-mode="'+mode+'"]').click();await page.locator('#g2-entry').click();await expect(page.locator('#g2-proof-list > li')).toHaveCount(1);await expect(page.locator('#incidence-premise')).toHaveValue('no');await expect(page.locator('#parallel-proof-status')).toContainText('1/4');await expect(page.locator('#oblique-count')).toHaveText(count);await expect(page.locator('#g1-proof-list > li')).toHaveCount(1);expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(progress);
});
test('文件直开和发布子路径的首次片段可主动核判断与一般证明',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地file与构建子路径兼容场景');
  await page.goto(pathToFileURL(resolve(__dirname,'../../math/high/solid-geometry.html')).href+'#plane-parallel-criterion');await judge(page);await rule(page);await prove(page);await expect(page.locator('#g2-overall')).toContainText('八步反证均已核对');const server=await startReleaseServer();try{await page.goto(server.origin+'/knowledge-visual/math/high/solid-geometry.html#plane-parallel-criterion');await expect(page.locator('#g2-readiness')).toContainText('已就绪');await judge(page);await rule(page);await prove(page,['assume',...order.filter(k=>k!=='assume')]);await expect(page.locator('#g2-overall')).toContainText('八步反证均已核对');}finally{await server.close();}
});
test('新模型/图形/控制器/样式失败禁假提交，旧性质/观察/练习仍可用',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地逐项资源故障注入');
  for(const resource of ['plane-parallel-criterion-model.js','plane-parallel-criterion-view.js','plane-parallel-criterion-lab.js','plane-parallel-criterion.css']){await page.route('**/assets/'+resource,r=>r.abort());await page.goto('about:blank');await page.goto(topic+'#plane-parallel-criterion');await expect(page.locator('#g2-readiness')).toContainText('未就绪');await expect(page.locator('#g2-check')).toBeDisabled();await page.locator('#parallel-property > summary').click();await expect(page.locator('#parallel-readiness')).toContainText('已就绪');await page.locator('[data-shape="sphere"]').click();await expect(page.locator('#solid-volume')).not.toHaveText('');await page.locator('.tab[data-mode="quiz"]').click();await page.locator('[data-idx="2"]').click();await expect(page.locator('.quiz-score')).toContainText('1/10');await page.unroute('**/assets/'+resource);}
});
test('共享几何/图形失败按实际依赖禁相关任务，共享旧证明失败不误禁G2',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'本地共享资源故障注入');
  for(const resource of ['space-incidence-model.js','spatial-diagram.js','spatial-proof-model.js','spatial-perpendicular-model.js']){await page.route('**/assets/'+resource,r=>r.abort());await page.goto('about:blank');await page.goto(topic+'#plane-parallel-criterion');if(['spatial-proof-model.js','spatial-perpendicular-model.js'].includes(resource)){await expect(page.locator('#g2-readiness')).toContainText('已就绪');await judge(page);await rule(page);await prove(page);await expect(page.locator('#g2-proof-list > li')).toHaveCount(8);}else{await expect(page.locator('#g2-readiness')).toContainText('未就绪');await expect(page.locator('#g2-check')).toBeDisabled();}await page.locator('[data-shape="sphere"]').click();await expect(page.locator('#solid-volume')).not.toHaveText('');await page.unroute('**/assets/'+resource);}
});
