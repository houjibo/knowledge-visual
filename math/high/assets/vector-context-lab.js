(function(){
'use strict';
const root=document.getElementById('vector-context-modeling');if(!root)return;const $=id=>document.getElementById('context-'+id),M=window.KVVectorContext;
if(!M){$('status').textContent='情境模型未能加载，本任务不能核对；上方坐标计算/基本定理、加法/数乘和数量积仍独立可用。';return;}
const sourceKeys=['kind','origin','d1','n1','d2','n2','ax','ay','bx','by','cx','cy'];let scene=null,dirty=false,fields=null,modelConfirmed=false;
const values=phase=>Object.fromEntries(fields[phase].map(f=>[f.id,$(phase+'-'+f.id).value]));
function feedback(phase,message,confirmed=false){$(''+phase+'-feedback').textContent=message;$(''+phase+'-feedback').dataset.confirmed=String(confirmed);}
function invalidateModel(){modelConfirmed=false;$('solution-inputs').disabled=true;$('solution-check').disabled=true;feedback('model','模型已修改，请重新核对；下游求解确认已撤销。');feedback('solution','模型先核对；保留已有求解输入，但不能核对旧模型。');}
function draft(){dirty=true;$('model-check').disabled=true;invalidateModel();$('status').textContent='情境草稿尚未应用：图、模型字段与参考仍对应上次已应用的情境，暂不能核对。';}
function sourceVisibility(){const triangle=$('kind').value==='midline';$('triangle-inputs').hidden=!triangle;$('quantity-inputs').hidden=triangle;$('input-note').textContent=triangle?'局部坐标限−3至3整数。共线或重合时拒绝应用，不将代数恒等式当非退化三角形。':'非零大小系数n为1—4整数：轴向大小n，斜向大小n√2；零段/零力须主动填n=0，不给方向。';}
function makeFields(phase){
 const host=$(phase+'-fields');host.replaceChildren();for(const f of fields[phase]){const wrap=document.createElement('div');wrap.className='context-field';const label=document.createElement('label'),id='context-'+phase+'-'+f.id;label.htmlFor=id;label.textContent=f.label;wrap.append(label);const e=document.createElement(f.choices?'select':'input');e.id=id;
  if(f.choices){const option=document.createElement('option');option.value='';option.textContent='请选择';e.append(option);for(const[k,v]of Object.entries(f.choices)){const option=document.createElement('option');option.value=k;option.textContent=v;e.append(option);}}
  else{e.type='text';e.inputMode='text';e.autocomplete='off';e.maxLength=24;}
  wrap.append(e);if(f.choices){const p=document.createElement('p');p.id=id+'-choice';p.className='context-choice';p.textContent='请选择';e.setAttribute('aria-describedby',p.id);wrap.append(p);}host.append(wrap);
 }
}
function reference(){
 const rows=phase=>fields[phase].map(f=>f.label+'：'+(f.choices?f.choices[f.expected]:M.format(f.n))).join('\n');
 $('reference-text').textContent='模型参考（不填答）\n'+rows('model')+'\n\n求解参考\n'+rows('solution')+'\n\n'+(scene.kind==='route'?'位移是E−O，路程是每段长度之和。返回起点可有非零路程；两段都零才是本次没有走动。':scene.kind==='force'?'追加F3=−R后总力为零。在惯性系速度不变，可以原本就在匀速运动；合力零不表示每个力都零。O只是共点的绘图锚点，其图上位置不成为力分量。':'中点位置随整体平移而变；MN位移不变。MN=AN−AM=(AC−AB)/2=BC/2；非退化保证BC非零。反序NM=−MN，不能把长度碰巧正确当所求有向关系正确。')+'\n有限参考和选择不代表自由建模或一般证明。';
}
function sourceText(){
 if(scene.kind==='midline'){$('source').textContent='已应用：A='+M.text(scene.A)+'、B='+M.text(scene.B)+'、C='+M.text(scene.C)+'，坐标长度单位u。M在AB中点，N在AC中点；求有向MN及其与有向BC的关系。';$('assumptions').textContent='三点已核为非退化三角形，B≠C。图中AB/AC/BC是线段；有向MN/BC需按指定点顺序建立，不把位置坐标当位移。';}
 else{const amount=i=>scene['d'+i]==='zero'?'0（无方向）':M.directions[scene['d'+i]].name+' '+scene['n'+i]+(M.directions[scene['d'+i]].v.every(x=>x!==0)?'√2':'')+' '+scene.unit;
  $('source').textContent=scene.kind==='route'?'已应用的虚构路线：从O='+M.text(scene.o)+'出发，第1段'+amount(1)+'，再走第2段'+amount(2)+'。东为+x，北为+y；求总位移、终点与总路程。':'已应用：质点受两个平面共点力，F1为'+amount(1)+'，F2为'+amount(2)+'。东为+x，北为+y；求合力与所需追加平衡力。';
  $('assumptions').textContent=scene.kind==='route'?'坐标与长度用km；这是虚构路线，不是真实采集。对角长度n√2对应两个分量各为±n，不能把该长度当每个分量。':'在惯性系中，仅讨论质点的两个平面共点外力，其余平面力已计入或忽略。O='+M.text(scene.o)+'仅为绘图锚点，轴刻度是相对O的力分量N，不是物理位置；不推广到不同作用点刚体的力矩平衡，也没有给质量、速度或时间。';
 }
 $('solution-note').textContent=scene.kind==='midline'?'按指定方向求MN；k是相对有向BC的系数。长度相同或平行不替代有向关系正确。':scene.kind==='route'?'总位移与终点位置分开填。模用√D km表示，只填根号内整数D；路程写成p+q√2 km，分别填整数p、q。':'合力模用√D N表示，只填根号内整数D。追加平衡力F3与R相反；先判断原来的两个力，再解释追加后。';
}
function draw(svg,segments,points,fit,side){
 const ns='http://www.w3.org/2000/svg',el=(tag,attrs,parent,text)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;parent.append(e);return e;},xy=p=>[180+(p[0]-fit.cx)*fit.unit,150-(p[1]-fit.cy)*fit.unit];svg.replaceChildren();svg.dataset.unit=fit.unit;svg.dataset.centerX=fit.cx;svg.dataset.centerY=fit.cy;
 const defs=el('defs',{},svg);let idx=0;const relative=scene.kind==='force'?scene.o:[0,0],span=Math.max(260/fit.unit,200/fit.unit),raw=Math.max(1,span/(Math.max(Math.abs(fit.cx-relative[0]),Math.abs(fit.cy-relative[1]),span)>=100?3:6)),pow=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].find(n=>n*pow>=raw)*pow;
 for(let k=Math.ceil((fit.cx-130/fit.unit-relative[0])/step);k*step+relative[0]<=fit.cx+130/fit.unit;k++){const n=k*step,x=xy([n+relative[0],0])[0];el('line',{x1:x,y1:40,x2:x,y2:260,stroke:n===0?'#8a9b94':'#e2ece7'},svg);el('text',{x,y:283,'text-anchor':'middle',fill:'#40554c'},svg,String(n));}
 for(let k=Math.ceil((fit.cy-100/fit.unit-relative[1])/step);k*step+relative[1]<=fit.cy+100/fit.unit;k++){const n=k*step,y=xy([0,n+relative[1]])[1];el('line',{x1:40,y1:y,x2:320,y2:y,stroke:n===0?'#8a9b94':'#e2ece7'},svg);el('text',{x:35,y:y+4,'text-anchor':'end',fill:'#40554c'},svg,String(n));}
 el('text',{x:348,y:20,'text-anchor':'end','data-axis-unit':'x'},svg,'x / '+scene.unit);el('text',{x:12,y:20,'data-axis-unit':'y'},svg,'y / '+scene.unit);
 for(const s of segments){const p=xy(s.a),q=xy(s.b),color={blue:'#185bb1',red:'#ad294e',green:'#207344',purple:'#783ba2',gray:'#64756e'}[s.color],data={'data-kind':s.kind,'data-name':s.name};
  if(M.same(s.a,s.b)){el('circle',{...data,cx:p[0],cy:p[1],r:5,fill:'white',stroke:color,'stroke-width':2,'data-zero':'true'},svg);continue;}
  let marker;if(s.arrow){const id='context-'+side+'-'+idx++,h=Math.min(7,Math.hypot(q[0]-p[0],q[1]-p[1])/3),m=el('marker',{id,viewBox:'0 0 8 8',refX:8,refY:4,markerWidth:h,markerHeight:h,orient:'auto',markerUnits:'userSpaceOnUse'},defs);el('path',{d:'M 0 0 L 8 4 L 0 8 z',fill:color},m);marker='url(#'+id+')';}
  el('line',{...data,x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':s.kind==='edge'?1.8:3,'stroke-dasharray':s.kind==='reference'?'7 4':'none',...(marker?{'marker-end':marker}:{})},svg);
 }
 for(const[name,p]of points){const q=xy(p);el('circle',{cx:q[0],cy:q[1],r:2.5,fill:'#243b35'},svg);el('text',{x:q[0]+(q[0]>280?-6:6),y:q[1]-9,'text-anchor':q[0]>280?'end':'start',fill:'#243b35'},svg,name);}
}
function render(){
 const a=values('model'),unitOK=a.unit===scene.unit,axesOK=a.axes===(scene.kind==='midline'?'cartesian':'eastNorth'),p=unitOK&&axesOK?M.preview(scene,a):{ok:false,segments:[]},f=p.ok?p.fit:scene.fit,show=$('show-reference').checked;
 const sourceSegments=scene.source.concat(show?scene.reference:[]),modelSegments=p.ok?p.segments:[],sourcePoints=scene.kind==='midline'?[['A',scene.A],['B',scene.B],['C',scene.C],...(show?[['M',scene.M],['N',scene.N]]:[])]:scene.kind==='route'?[[M.same(scene.o,scene.E)?'O=E':'O',scene.o],...(M.same(scene.o,scene.E)?[]:[['E',scene.E]])]:[['O（共点）',scene.o]];
 draw($('source-plot'),sourceSegments,sourcePoints,f,'source');draw($('model-plot'),modelSegments,p.ok?(scene.kind==='midline'?[['M′',p.segments[3].a],['N′',p.segments[3].b]]:[['O',scene.o]]):[],f,'model');
 $('plot-status').textContent=p.ok?'按你的当前数值作图，尚不代表模型正确；图形不会修正输入。':!unitOK||!axesOK?'请先选与原情境一致的单位和坐标约定，再填模型数值；单位/坐标不同暂不能画在同一尺度上，原输入保留。':'模型数值尚不完整或无效；不把空白当零，不显示旧模型作新答案。';
 const rows=segs=>segs.map(s=>s.name+'：'+(scene.kind==='force'?'相对O的分量 '+M.text(M.sub(s.a,scene.o))+' → '+M.text(M.sub(s.b,scene.o)):M.text(s.a)+' → '+M.text(s.b))).join('\n');
 // Arbitrary learner fractions may not be halves; use their finite numeric rendering here only.
 const learnerRows=modelSegments.map(s=>{const a=scene.kind==='force'?M.sub(s.a,scene.o):s.a,b=scene.kind==='force'?M.sub(s.b,scene.o):s.b;return s.name+'：('+a.join(', ')+') → ('+b.join(', ')+')';}).join('\n');
 $('coordinates').textContent='原情境 / 可选参考（'+scene.unit+'）\n'+rows(sourceSegments)+'\n\n我的模型（'+scene.unit+'；'+(scene.kind==='force'?'相对O的力分量，锚点位置不表示力值':'端点坐标')+'）\n'+(p.ok?learnerRows:'尚未绘制有效的当前模型');sizeLabels();
}
function sizeLabels(){for(const id of ['source-plot','model-plot']){const e=$(id),w=e.clientWidth;if(w>0)e.style.setProperty('--context-label-font',Math.max(12,Math.ceil(12*360/w))+'px');}}
function apply(){const next=M.snapshot(Object.fromEntries(sourceKeys.map(k=>[k,$(k).value])));if(!next.ok){draft();$('status').textContent=next.message;$(next.field).focus();return;}scene=next;dirty=false;modelConfirmed=false;fields=M.schemas(scene);makeFields('model');makeFields('solution');$('model-inputs').disabled=false;$('model-check').disabled=false;$('solution-inputs').disabled=true;$('solution-check').disabled=true;feedback('model','请先主动确定对象、单位、条件和模型，所有答案均为空白。');feedback('solution','模型先核对，再求解和解释；不记录主题完成。');$('observation').hidden=false;sourceText();reference();render();$('status').textContent='情境已应用。先建模，再求解、解释；修改情境需重新应用，本任务不保存作答。';root.dataset.ready='true';}
for(const i of [1,2])for(const[k,d]of Object.entries(M.directions)){const e=document.createElement('option');e.value=k;e.textContent=d.name;$('d'+i).append(e);}
for(const[k,p]of Object.entries(M.presets)){const e=document.createElement('option');e.value=k;e.textContent=p.name;$('preset').append(e);}
function preset(){const p=M.presets[$('preset').value];if(p)for(const k of sourceKeys)if(Object.prototype.hasOwnProperty.call(p,k))$(k).value=p[k];sourceVisibility();draft();}
$('preset').value='route34';preset();
$('preset').addEventListener('change',preset);for(const k of sourceKeys)$(k).addEventListener($(k).tagName==='SELECT'?'change':'input',()=>{$('preset').value='';sourceVisibility();draft();});$('apply').addEventListener('click',apply);
function answerEdit(phase,event){const e=event.target;if(e.tagName==='SELECT')$(phase+'-'+e.id.split('context-'+phase+'-')[1]+'-choice').textContent=e.selectedOptions[0]?.textContent||'请选择';if(phase==='model'){invalidateModel();render();}else feedback('solution','求解/解释已修改，请重新核对。');}
for(const phase of ['model','solution'])for(const type of ['input','change'])$(phase+'-fields').addEventListener(type,e=>answerEdit(phase,e));
function focusFailure(phase,result){feedback(phase,result.message,result.ok);if(!result.ok){$(phase+'-'+result.field).focus();$(phase+'-'+result.field).scrollIntoView({block:'center'});}}
$('model-check').addEventListener('click',()=>{if(dirty||!scene)return;const r=M.gradeModel(scene,values('model'));modelConfirmed=r.ok;$('solution-inputs').disabled=!r.ok;$('solution-check').disabled=!r.ok;focusFailure('model',r);});
$('solution-check').addEventListener('click',()=>{if(dirty||!modelConfirmed||!scene)return;focusFailure('solution',M.gradeSolution(scene,values('solution')));});
$('show-reference').addEventListener('change',render);if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(sizeLabels);for(const id of ['source-plot','model-plot'])observer.observe($(id));}window.addEventListener('resize',sizeLabels);
$('source-inputs').disabled=false;apply();
})();
