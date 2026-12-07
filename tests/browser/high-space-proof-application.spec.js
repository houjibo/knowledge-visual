const {test,expect}=require('@playwright/test');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {startReleaseServer}=require('./release-server');
const topic=process.env.KV_PUBLISHED_BASE_URL?new URL('math/high/solid-geometry.html',process.env.KV_PUBLISHED_BASE_URL.replace(/\/?$/,'/')).href:'/math/high/solid-geometry.html';
// Independently written answers and proof paths; never read product reference/definition.
const common={goal:'perpendicular',shape:'yes',first:'yes',second:'yes',eligible:'yes'};
const plans={tetra:{...common,targetLine:'BC',targetPlane:'ADO',point:'midBC',line1:'AO',line2:'DO'}};
for(const aux of ['AA1','CC1','OO1'])plans[aux]={...common,targetLine:'BD',targetPlane:'ACC1A1',point:aux==='OO1'?'diagonalIntersection':'notNeeded',line1:'AC',line2:aux};
const paths={
  tetra:[['second','isoD'],['contained','planePoints'],['first','isoA'],['intersection','nondegenerate'],['finish','g3']],
  AA1:[['vertical','boxGiven'],['basePerp','normalDefinition'],['diagonals','square'],['intersection','nondegenerate'],['contained','diagonalPlane'],['finish','g3']],
  CC1:[['diagonals','square'],['contained','diagonalPlane'],['intersection','nondegenerate'],['vertical','boxGiven'],['basePerp','normalDefinition'],['finish','g3']],
  OO1:[['vertical','boxGiven'],['basePerp','normalDefinition'],['auxPerp','parallelRight'],['contained','planeParallelConstruction'],['diagonals','square'],['intersection','nondegenerate'],['finish','g3']]
};
async function enter(page,url=topic){await page.goto(url+'#space-proof-application');await expect(page.locator('#space-proof-application')).toHaveAttribute('open','');await expect(page.locator('#spa-readiness')).toContainText('已就绪');}
async function configure(page,task,variant='given',extra={}){await page.locator('#spa-config-task').selectOption(task);await page.locator('#spa-config-variant').selectOption(variant);for(const[k,v]of Object.entries(extra))await page.locator('#spa-config-'+k).selectOption(String(v));await page.locator('#spa-apply').click();await expect(page.locator('#space-proof-application')).toHaveAttribute('data-draft','false');}
async function fill(page,p){for(const[k,v]of Object.entries(p))await page.locator('#spa-plan-'+k).selectOption(v);}
async function confirm(page,p){await fill(page,p);await page.locator('#spa-plan-check').click();await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','true');}
async function step(page,key,reason){await page.locator('#spa-step').selectOption(key);await page.locator('#spa-reason').selectOption(reason);await page.locator('#spa-proof-check').click();}
async function snapshot(page){return page.locator('#spa-proof-list li').evaluateAll(es=>es.map(e=>({step:e.dataset.step,text:e.textContent})));}
async function prove(page,route){for(const[key,reason]of paths[route])await step(page,key,reason);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','true');}
for(const route of ['tetra','AA1','CC1','OO1'])test('主动构造后实际完成路线 '+route,async({page})=>{
  await enter(page);await configure(page,route==='tetra'?'tetra':'box');await confirm(page,plans[route]);await prove(page,route);
  await expect(page.locator('#spa-proof-list li')).toHaveCount(paths[route].length);
  const text=await page.locator('#spa-proof-list').innerText();expect(text).toContain(route==='tetra'?'BC⊥平面ADO':'BD⊥平面ACC1A1');
  const line=await page.locator('#spa-diagram [data-role="reference2"]').evaluate(e=>({name:e.dataset.name,p:e.dataset.sourceP,q:e.dataset.sourceQ}));
  expect(line).toEqual({name:route==='tetra'?'DO':route,p:route==='tetra'?'0,0,270':route==='AA1'?'0,0,0':route==='CC1'?'270,270,0':'135,135,0',q:route==='tetra'?'0,0,0':route==='AA1'?'0,0,270':route==='CC1'?'270,270,270':'135,135,270'});
  if(route==='AA1'||route==='CC1'){await expect(page.locator('#spa-plan-point')).toHaveValue('notNeeded');expect(text).toContain('相交于'+(route==='AA1'?'A':'C'));await page.locator('#spa-reference > summary').click();await expect(page.locator('#spa-diagram circle[data-points="Q"]')).toHaveCount(1);}
});
test('交换参考线角色与可选O均可用，不偷换为默认辅助线',async({page})=>{
  await enter(page);
  for(const route of ['tetra','AA1','CC1','OO1']){
    await configure(page,route==='tetra'?'tetra':'box');const p={...plans[route],line1:plans[route].line2,line2:plans[route].line1};if(route==='AA1'||route==='CC1')p.point='diagonalIntersection';await confirm(page,p);await prove(page,route);
    await expect(page.locator('#spa-diagram [data-role="reference1"]')).toHaveAttribute('data-name',route==='tetra'?'DO':route);
    await expect(page.locator('#spa-diagram [data-role="reference2"]')).toHaveAttribute('data-name',route==='tetra'?'AO':'AC');
  }
});
test('缺给定而仍真、真实反例和退化只确认分析，不伪称完成证明',async({page})=>{
  await enter(page);
  for(const [task,variant,shape,first,second,reference]of [
    ['tetra','withheldA','yes','no','yes','实际垂直'],['tetra','withheldD','yes','yes','no','实际垂直'],['tetra','unequalA','yes','no','yes','相交但不垂直'],['tetra','unequalD','yes','yes','no','相交但不垂直'],['tetra','collapsed','no','yes','yes','未定义'],
    ['box','withheldSquare','yes','no','yes','实际垂直'],['box','withheldNormal','yes','yes','no','实际垂直'],['box','rectangle','yes','no','yes','相交但不垂直'],['box','slanted','yes','yes','no','相交但不垂直'],['box','collapsed','no','yes','no','未定义']]){
    await configure(page,task,variant);await confirm(page,{...plans[task==='tetra'?'tetra':'AA1'],shape,first,second,eligible:'no'});await expect(page.locator('#spa-proof-check')).toBeDisabled();await expect(page.locator('#spa-proof-list li')).toHaveCount(0);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-reference-text')).toContainText(reference);
    if(variant==='collapsed'){await expect(page.locator('#spa-diagram [data-role="target-plane"]')).toHaveCount(0);if(task==='box'){await expect(page.locator('#spa-diagram [data-role="reference2"]')).toHaveCount(0);await expect(page.locator('#spa-diagram text')).toContainText(['A=A1']);}}
  }
});
test('正确结论不能掩盖错目标、错中点、重复线和错误已知',async({page})=>{
  await enter(page);await page.locator('#spa-plan-check').click();await expect(page.locator('#spa-plan-goal')).toBeFocused();
  for(const change of [{goal:'parallel'},{targetLine:'AD'},{targetPlane:'ABC'},{point:'midAD',eligible:'no'},{line2:'AO',eligible:'no'},{first:'no'}]){
    await fill(page,{...plans.tetra,...change});await page.locator('#spa-plan-check').click();await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-proof-check')).toBeDisabled();for(const[k,v]of Object.entries(change))await expect(page.locator('#spa-plan-'+k)).toHaveValue(v);
  }
  await configure(page,'box');await fill(page,{...plans.OO1,point:'midAB',eligible:'no'});await page.locator('#spa-plan-check').click();await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-diagram [data-role="reference2"]')).toHaveAttribute('data-source-p','135,0,0');await expect(page.locator('#spa-diagram [data-role="reference2"]')).toHaveAttribute('data-source-q','135,0,270');
  await page.locator('#spa-plan-point').selectOption('notNeeded');await expect(page.locator('#spa-diagram [data-role="reference2"]')).toHaveCount(0);
});
test('循环、投影和依赖拒绝；撤中间步骤只撤传递依赖',async({page})=>{
  await enter(page);await configure(page,'box');await confirm(page,plans.OO1);await step(page,'finish','g3');await expect(page.locator('#spa-proof-feedback')).toContainText('先记录');await expect(page.locator('#spa-proof-list li')).toHaveCount(0);
  for(const reason of ['target','reverse','picture','sameFoot','onePerp']){await step(page,'diagonals',reason);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-proof-list li')).toHaveCount(0);}
  await prove(page,'OO1');await page.locator('[data-undo="vertical"]').click();expect(await page.locator('#spa-proof-list li').evaluateAll(es=>es.map(e=>e.dataset.step))).toEqual(['contained','diagonals','intersection']);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','false');
  for(const[key,reason]of [['vertical','boxGiven'],['basePerp','normalDefinition'],['auxPerp','parallelRight'],['finish','g3']])await step(page,key,reason);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','true');await page.locator('#spa-proof-reset').click();await expect(page.locator('#spa-proof-list li')).toHaveCount(0);await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','true');
});
test('重复核对、观察、折叠及同片段返回保链；改构造撤旧确认',async({page})=>{
  await enter(page);await confirm(page,plans.tetra);await step(page,'second','isoD');await page.locator('#spa-step').selectOption('first');await page.locator('#spa-reason').selectOption('isoA');await page.locator('#spa-view').selectOption('second');await page.locator('#spa-reference > summary').click();await page.locator('#space-proof-application > summary').click();await page.locator('#spa-entry').click();await expect(page.locator('#spa-step')).toHaveValue('first');await expect(page.locator('#spa-reason')).toHaveValue('isoA');await expect(page.locator('#spa-proof-list li')).toHaveCount(1);for(const[k,r]of [['first','isoA'],['contained','planePoints'],['intersection','nondegenerate'],['finish','g3']])await step(page,k,r);const before=await snapshot(page);await page.locator('#spa-plan-check').click();expect(await snapshot(page)).toEqual(before);
  await page.locator('#spa-view').selectOption('second');await page.locator('#spa-reference > summary').click();expect(await snapshot(page)).toEqual(before);await page.locator('#space-proof-application > summary').click();await expect(page.locator('.kv-nav')).toHaveCSS('position','fixed');await page.locator('#spa-entry').click();expect(await snapshot(page)).toEqual(before);await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','true');
  await page.locator('#spa-plan-line1').selectOption('DO');await expect(page.locator('#spa-plan-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-proof-list li')).toHaveCount(0);await expect(page.locator('#spa-proof-check')).toBeDisabled();
});
test('参数草稿保旧图/作答/链只读，取消恢复，应用才清新题',async({page})=>{
  await enter(page);await confirm(page,plans.tetra);await prove(page,'tetra');const proof=await snapshot(page),diagram=await page.locator('#spa-diagram').innerHTML();await page.locator('#spa-config-task').selectOption('box');await expect(page.locator('#space-proof-application')).toHaveAttribute('data-draft','true');await expect(page.locator('#spa-plan-check')).toBeDisabled();await expect(page.locator('#spa-proof-check')).toBeDisabled();expect(await snapshot(page)).toEqual(proof);expect(await page.locator('#spa-diagram').innerHTML()).toBe(diagram);await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','false');await expect(page.locator('#spa-plan-targetLine')).toHaveValue('BC');
  await page.locator('#spa-cancel-draft').click();await expect(page.locator('#spa-config-task')).toHaveValue('tetra');await expect(page.locator('#spa-proof-feedback')).toHaveAttribute('data-confirmed','true');expect(await snapshot(page)).toEqual(proof);
  await page.locator('#spa-config-task').selectOption('box');await page.locator('#spa-apply').click();await expect(page.locator('#spa-plan-targetLine')).toHaveValue('');await expect(page.locator('#spa-proof-list li')).toHaveCount(0);await expect(page.locator('#spa-plan-point')).toContainText('不需构造O');
});
test('实际投影点线与面片同源，斜置/换轴/两视向不退化',async({page})=>{
  await enter(page);await page.setViewportSize({width:320,height:900});
  for(const task of ['tetra','box'])for(const frame of ['axial','tilted','spatial'])for(const orientation of [0,1,2]){
    await configure(page,task,'given',{frame,orientation,h:4,...(task==='tetra'?{s:2,a:4,shift:-2}:{w:2})});await fill(page,plans[task==='tetra'?'tetra':'OO1']);let previous;
    for(const view of ['first','second']){
      await page.locator('#spa-view').selectOption(view);const g=await page.locator('#spa-diagram').evaluate(svg=>({width:svg.clientWidth,vb:svg.viewBox.baseVal.width,points:Object.fromEntries([...svg.querySelectorAll('circle[data-points]')].flatMap(e=>e.dataset.points.split(',').map(n=>[n,[+e.getAttribute('cx'),+e.getAttribute('cy')]]))),lines:Object.fromEntries([...svg.querySelectorAll('line[data-role]')].map(e=>[e.dataset.role,['x1','y1','x2','y2'].map(k=>+e.getAttribute(k))])),patch:[...svg.querySelector('[data-role="target-plane"]').points].map(p=>[p.x,p.y]),labels:[...svg.querySelectorAll('text')].map(e=>{const b=e.getBBox();return{x:b.x,y:b.y,w:b.width,h:b.height,font:parseFloat(getComputedStyle(e).fontSize),svgH:svg.viewBox.baseVal.height};})}));
      expect(Math.abs(g.width-g.vb)).toBeLessThan(1.1);const names=task==='tetra'?['A','D','O']:['A','C','C1','A1'];for(const[i,n]of names.entries())for(let d=0;d<2;d++)expect(Math.abs(g.patch[i][d]-g.points[n][d])).toBeLessThan(.0001);const area=Math.abs(g.patch.reduce((s,a,i)=>{const b=g.patch[(i+1)%g.patch.length];return s+a[0]*b[1]-a[1]*b[0];},0))/2;expect(area).toBeGreaterThan(100);
      for(const[role,ends]of Object.entries(task==='tetra'?{target:['B','C'],reference1:['A','O'],reference2:['D','O']}:{target:['B','D'],reference1:['A','C'],reference2:['O','O1']})){const[x1,y1,x2,y2]=g.lines[role];expect(Math.hypot(x2-x1,y2-y1)).toBeGreaterThan(8);for(const n of ends){const[x,y]=g.points[n];expect(Math.abs((x-x1)*(y2-y1)-(y-y1)*(x2-x1))).toBeLessThan(1e-6);}}
      for(const b of g.labels){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);expect(b.x+b.w).toBeLessThanOrEqual(g.vb);expect(b.y+b.h).toBeLessThanOrEqual(b.svgH);expect(b.font*g.width/g.vb).toBeGreaterThanOrEqual(12);}
      if(previous)expect(g.lines.target).not.toEqual(previous);previous=g.lines.target;
    }
  }
});
test('320到1280控件/完整理由可读，真实键盘焦点不被返回导航遮挡',async({page})=>{
  await enter(page);await configure(page,'box');await fill(page,plans.OO1);
  for(const width of [320,500,650,800,1280]){
    await page.setViewportSize({width,height:900});await page.locator('#spa-plan-eligible').focus();await page.keyboard.press('Tab');await expect(page.locator('#spa-plan-check')).toBeFocused();expect(parseFloat(await page.locator('#spa-plan-check').evaluate(e=>getComputedStyle(e).outlineWidth))).toBeGreaterThanOrEqual(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);const boxes=await page.locator('#space-proof-application select').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>{const b=e.getBoundingClientRect();return{x:b.x,right:b.right,w:b.width};}));for(const b of boxes){expect(b.x).toBeGreaterThanOrEqual(0);expect(b.right).toBeLessThanOrEqual(width);expect(b.w).toBeGreaterThan(100);}expect((await page.locator('.kv-nav').boundingBox()).y+(await page.locator('.kv-nav').boundingBox()).height).toBeLessThanOrEqual(0);
  }
  await page.keyboard.press('Enter');await expect(page.locator('#spa-step')).toBeFocused();await page.locator('#spa-step').selectOption('auxPerp');await page.locator('#spa-reason').selectOption('parallelRight');await expect(page.locator('#spa-reason-full')).toContainText('OO1∥AA1');await expect(page.locator('#spa-reason-full')).toContainText('直角关系');
});
test('原E/F/G3、斜二测、八图体四模式与进度保持独立',async({page})=>{
  await enter(page);const progress=await page.evaluate(()=>{PageProgress.markDone('complex-numbers');return localStorage.getItem('kv-math-progress-v2');});await confirm(page,plans.tetra);await step(page,'first','isoA');
  for(const[prefix,key,reason]of [['parallel','separate','planeDefinition'],['sections','separate','planeDefinition'],['normal','assume','assumption']]){await page.locator('#'+prefix+'-entry').click();await page.locator('#'+prefix+'-step').selectOption(key);await page.locator('#'+prefix+'-reason').selectOption(reason);await page.locator('#'+prefix+'-proof-submit').click();}
  await page.locator('#criterion-entry').click();for(const[k,v]of Object.entries({plane:'both',pair:'intersect',conclusion:'perpendicular'}))await page.locator('#criterion-rule-'+k).selectOption(v);await page.locator('#criterion-rule-check').click();await page.locator('#incidence-entry').click();await page.locator('#incidence-task').selectOption('two');await page.locator('#oblique-entry').click();await page.locator('#oblique-angle').selectOption('45');await page.locator('#oblique-y-scale').selectOption('0.5');await page.locator('#oblique-xz-scale').selectOption('1');await page.locator('#oblique-rules-check').click();
  for(const shape of ['prism','pyramid','squareFrustum','circularFrustum','compositeSilo','cylinder','cone','sphere'])await page.locator('[data-shape="'+shape+'"]').click();for(const mode of ['threeview','unfold','quiz','explore'])await page.locator('.tab[data-mode="'+mode+'"]').click();
  for(const prefix of ['parallel','sections','normal'])await expect(page.locator('#'+prefix+'-proof-status')).toContainText(prefix==='normal'?'1/7':'1/4');await expect(page.locator('#criterion-rule-feedback')).toContainText('一般判定陈述相符');await expect(page.locator('#incidence-task')).toHaveValue('two');await page.locator('#spa-entry').click();await expect(page.locator('#spa-proof-list li')).toHaveCount(1);expect(await page.evaluate(()=>localStorage.getItem('kv-math-progress-v2'))).toBe(progress);
});
test('file直开、发布子路径和首次片段能构造并完成新路线',async({page})=>{
  test.skip(!!process.env.KV_PUBLISHED_BASE_URL,'仅本地兼容情境');await enter(page,pathToFileURL(resolve(__dirname,'../../math/high/solid-geometry.html')).href);await confirm(page,plans.tetra);await prove(page,'tetra');const server=await startReleaseServer();try{await enter(page,server.origin+'/knowledge-visual/math/high/solid-geometry.html');await configure(page,'box');await confirm(page,plans.CC1);await prove(page,'CC1');}finally{await server.close();}
});
test('新模型/绘图/控制器/样式失败禁假提交，原练习仍能操作',async({page})=>{
  for(const resource of ['space-proof-application-model.js','space-proof-application-view.js','space-proof-application-lab.js','space-proof-application.css']){
    await page.route('**/assets/'+resource,r=>r.abort());await page.goto('about:blank');await page.goto(topic+'#space-proof-application');await expect(page.locator('#spa-plan-check')).toBeDisabled();await expect(page.locator('#spa-readiness')).toContainText('未就绪');await expect(page.locator('#planes-readiness')).toContainText('已就绪');await page.locator('.tab[data-mode="quiz"]').click();await page.locator('[data-idx="2"]').click();await expect(page.locator('.quiz-score')).toContainText('1/10');await page.unroute('**/assets/'+resource);
  }
});
test('旧共用空间模型失败准确隔离，新局部证明模型仍可执行',async({page})=>{
  await page.route('**/assets/space-incidence-model.js',r=>r.abort());await enter(page);await expect(page.locator('#criterion-check')).toBeDisabled();await expect(page.locator('#incidence-readiness')).toContainText('未就绪');await confirm(page,plans.tetra);await prove(page,'tetra');
});
