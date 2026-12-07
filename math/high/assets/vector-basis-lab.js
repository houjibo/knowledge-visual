(function(){
'use strict';
const root=document.getElementById('vector-basis-theorem');if(!root)return;const $=id=>document.getElementById('basis-'+id),M=window.KVVectorBasis;
if(!M){$('status').textContent='基本定理任务未能加载，暂不能核对。上方坐标计算和其他入口仍可使用。';return;}
const geom=['origin','e1x','e1y','e2x','e2y','tx','ty'],coef=['lambda','mu','lambda2','mu2'],answerKeys=['classification','basis','caseReason','premise','equation','proof',...coef];
let scene=null,preview=null,dirty=false;
const ns='http://www.w3.org/2000/svg';
function element(tag,attrs,parent,content){const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(content!==undefined)e.textContent=content;parent.append(e);return e;}
function confirmation(message='作答已修改，请重新核对。'){ $('feedback').dataset.confirmed='false';$('feedback').textContent=message;}
function allAnswers(){return Object.fromEntries(answerKeys.map(k=>[k,$(k).value]));}
function draw(svg,side,fit){
 svg.replaceChildren();const xy=p=>({x:180+(M.number(p.x)-fit.cx)*fit.unit,y:150-(M.number(p.y)-fit.cy)*fit.unit});
 svg.dataset.unit=fit.unit;svg.dataset.centerX=fit.cx;svg.dataset.centerY=fit.cy;
 const defs=element('defs',{},svg);let arrowIndex=0;
 const clip=element('clipPath',{id:'basis-'+side+'-clip'},defs);element('rect',{x:30,y:30,width:300,height:240},clip);
 const grid=element('g',{'aria-hidden':'true'},svg),span=Math.max(fit.maxX-fit.minX,fit.maxY-fit.minY),rawStep=Math.max(1,span/6),power=10**Math.floor(Math.log10(rawStep)),step=[1,2,5,10].find(n=>n*power>=rawStep)*power;
 for(let x=Math.ceil(fit.minX/step)*step;x<=fit.maxX+1e-9;x+=step){const px=180+(x-fit.cx)*fit.unit;element('line',{x1:px,y1:30,x2:px,y2:270,stroke:Math.abs(x)<1e-9?'#7d8ba0':'#e3eaf3'},grid);element('text',{x:px,y:288,'text-anchor':'middle','font-size':12,fill:'#44546a'},grid,String(Number(x.toPrecision(6))));}
 for(let y=Math.ceil(fit.minY/step)*step;y<=fit.maxY+1e-9;y+=step){const py=150-(y-fit.cy)*fit.unit;element('line',{x1:30,y1:py,x2:330,y2:py,stroke:Math.abs(y)<1e-9?'#7d8ba0':'#e3eaf3'},grid);element('text',{x:25,y:py+4,'text-anchor':'end','font-size':12,fill:'#44546a'},grid,String(Number(y.toPrecision(6))));}
 element('text',{x:340,y:288,'font-size':13},grid,'x');element('text',{x:12,y:18,'font-size':13},grid,'y');
 if(scene.rank===1){
  const o=scene.o,d=scene.span,ox=M.number(o.x),oy=M.number(o.y),dx=M.number(d.x),dy=M.number(d.y);let lo=-Infinity,hi=Infinity;
  for(const[v,w,min,max]of [[ox,dx,fit.minX,fit.maxX],[oy,dy,fit.minY,fit.maxY]])if(w!==0){const t1=(min-v)/w,t2=(max-v)/w;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}
  element('line',{'data-kind':'span',x1:180+(ox+lo*dx-fit.cx)*fit.unit,y1:150-(oy+lo*dy-fit.cy)*fit.unit,x2:180+(ox+hi*dx-fit.cx)*fit.unit,y2:150-(oy+hi*dy-fit.cy)*fit.unit,stroke:'#64748b','stroke-width':2,'stroke-dasharray':'3 4','clip-path':'url(#basis-'+side+'-clip)'},svg);
 }
 function arrow(name,a,b,kind,key,dashed=false){
  const p=xy(a),q=xy(b),color={e1:'#185bb1',e2:'#b32b50',target:'#207344',result:'#7038a6',residual:'#995600'}[key],data={'data-kind':kind,'data-name':name,'data-ax':M.format(a.x),'data-ay':M.format(a.y),'data-bx':M.format(b.x),'data-by':M.format(b.y)};
  if(M.same(a,b)){element('circle',{...data,cx:p.x,cy:p.y,r:kind==='basis'?4:5,fill:'white',stroke:color,'stroke-width':2,'data-zero':'true'},svg);return;}
  const markerId='basis-'+side+'-arrow-'+arrowIndex++,head=Math.min(7,Math.hypot(q.x-p.x,q.y-p.y)/3),marker=element('marker',{id:markerId,viewBox:'0 0 8 8',refX:8,refY:4,markerWidth:head,markerHeight:head,orient:'auto',markerUnits:'userSpaceOnUse'},defs);
  element('path',{d:'M 0 0 L 8 4 L 0 8 z',fill:color},marker);
  element('line',{...data,x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:color,'stroke-width':kind==='basis'?1.5:3,'stroke-dasharray':dashed?'6 4':'none','marker-end':'url(#'+markerId+')'},svg);
 }
 if($('show-basis').checked){arrow('e1',scene.o,M.vadd(scene.o,scene.e1),'basis','e1',true);arrow('e2',scene.o,M.vadd(scene.o,scene.e2),'basis','e2',true);}
 arrow('t',scene.o,scene.target,'target','target',true);
 if(preview){preview[side].forEach(s=>arrow(s.name,s.a,s.b,'path',s.name==='λe1'?'e1':'e2'));arrow('我的合向量',scene.o,preview.end,'result','result',true);if(!preview.match)arrow('t−我的合向量',preview.end,scene.target,'residual','residual',true);}
 const names=[['O',scene.o],['T',scene.target],...(preview?[['E',preview.end]]:[])],groups=[];
 for(const[name,p]of names){const group=groups.find(g=>M.same(g.p,p));if(group)group.names.push(name);else groups.push({p,names:[name]});}
 for(const g of groups){const p=xy(g.p);element('circle',{cx:p.x,cy:p.y,r:2.5,fill:'#25354b'},svg);element('text',{x:p.x+7,y:p.y-8,'font-size':14,fill:'#25354b'},svg,g.names.join('='));}
}
function render(){
 const f=M.fit(scene,preview);draw($('left'),'left',f);draw($('right'),'right',f);
 $('source').textContent='已应用：O='+M.text(scene.o)+'；e1='+M.text(scene.e1)+'，e2='+M.text(scene.e2)+'，t='+M.text(scene.t)+'。T=O+t。';
 $('span-note').textContent=scene.rank===0?'两个给定向量都是零：它们只能合成零位移，可到达的位置只有O。':scene.rank===1?'灰色点线表示给定向量的线性组合可到达的整条直线；箭头有限长度不限制实数倍的可达范围。':'蓝/红细虚线是原e1/e2，绿色虚线是目标t；原e1/e2不要求互相垂直或长度为1。';
 $('plot-status').textContent=preview?'本图显示已绘制系数 λ='+M.format(preview.values[0])+'，μ='+M.format(preview.values[1])+'；合向量='+M.text(preview.result)+'，残差t−合向量='+M.text(preview.residual)+'。'+(preview.match?'这组到达目标，但一次到达不证明表示唯一。':'这组尚未到达目标；一次试配失败也不独自证明无解。'):'尚未绘制系数。先预测并填写，再点“绘制我的系数”；图形观察不提交判断。';
 $('coordinates').textContent=preview?['左侧：',...preview.left.map(s=>s.name+': '+M.text(s.a)+' → '+M.text(s.b)+'，位移'+M.text(s.v)), '右侧：',...preview.right.map(s=>s.name+': '+M.text(s.a)+' → '+M.text(s.b)+'，位移'+M.text(s.v))].join('\n'):'当前仅显示原基和目标，未生成试配系数或伪分解。';
 const ref=scene.solution?'一组表示 λ='+M.format(scene.solution[0])+'，μ='+M.format(scene.solution[1])+(scene.alternative?'；另一组 λ='+M.format(scene.alternative[0])+'，μ='+M.format(scene.alternative[1]):''):'没有表示，不能造一组系数或交点。';
 $('reference-text').textContent='当前目标：'+({one:'唯一表示',none:'没有表示',many:'无穷多表示'}[scene.classification])+'。'+ref+'\n这两个向量'+(scene.basis?'能':'不能')+'唯一表示平面内的任意目标。\n'+M.caseReasons[scene.rank===2?'independent':scene.rank===0?(scene.classification==='many'?'zeroReach':'zeroMiss'):scene.classification==='many'?'onLine':'offLine']+'\n参考不填答案、不绘制正确系数、不写完成记录。';
}
function choices(){for(const id of ['caseReason','equation','proof'])$('choice-'+id).textContent=$(id).selectedOptions[0]?.textContent||'请选择';}
function resetAnswers(){for(const key of answerKeys)$(key).value='';choices();preview=null;confirmation('几何已应用。请先分类、填系数并说明；一般论证始终以“不共线”为前提。');}
function markDirty(){dirty=true;for(const id of ['check','plot','plot2'])$(id).disabled=true;confirmation('几何草稿未应用，旧确认已撤销。请先应用有效几何。');$('status').textContent='草稿未应用；图和参考仍是上次已应用的几何，暂不能核对或绘制新系数。';}
function apply(){const next=M.snapshot(Object.fromEntries(geom.map(k=>[k,$(k).value])));if(!next.ok){markDirty();$('status').textContent=next.message;$(next.field).focus();return;}scene=next;dirty=false;resetAnswers();render();$('answers').disabled=false;for(const id of ['check','plot','plot2'])$(id).disabled=false;$('observation').hidden=false;$('status').textContent='基本定理任务已就绪；修改几何后须重新应用。本任务不保存作答、不记录主题完成。';root.dataset.ready='true';}
function plot(second){if(dirty||!scene)return;const keys=second?['lambda2','mu2']:['lambda','mu'],next=M.trial(scene,keys.map(k=>$(k).value));if(!next.ok){$('plot-status').textContent=next.message;$(keys.find(k=>!M.coefficient($(k).value))||keys[0]).focus();return;}preview=next;render();}
function options(id,items){for(const[k,label]of Object.entries(items)){const o=document.createElement('option');o.value=k;o.textContent=label;$(id).append(o);}}
options('preset',Object.fromEntries(Object.entries(M.presets).map(([k,v])=>[k,v.name])));options('caseReason',M.caseReasons);options('equation',M.equations);options('proof',M.proofReasons);
$('preset').value='oblique';$('preset').addEventListener('change',()=>{const p=M.presets[$('preset').value];if(p)for(const k of geom.filter(k=>k!=='origin'))$(k).value=p[k];markDirty();});
for(const k of geom)$(k).addEventListener(k==='origin'?'change':'input',()=>{if(k!=='origin')$('preset').value='';markDirty();});
$('swap').addEventListener('click',()=>{for(const axis of ['x','y']){const a=$('e1'+axis),b=$('e2'+axis),v=a.value;a.value=b.value;b.value=v;}$('preset').value='';markDirty();});
$('apply').addEventListener('click',apply);$('plot').addEventListener('click',()=>plot(false));$('plot2').addEventListener('click',()=>plot(true));
$('answers').addEventListener('input',e=>{confirmation();if(coef.some(k=>e.target===$(k))){preview=null;render();}});$('answers').addEventListener('change',()=>{choices();confirmation();});
$('clear-coefficients').addEventListener('click',()=>{for(const k of coef)$(k).value='';preview=null;render();confirmation('系数已清空；若当前认为无解，请保留空白并说明理由。');});
$('show-basis').addEventListener('change',()=>{if(scene)render();});
$('check').addEventListener('click',()=>{if(dirty||!scene)return;const result=M.grade(scene,allAnswers());$('feedback').textContent=result.message;$('feedback').dataset.confirmed=String(result.ok);if(!result.ok){$(result.field).focus();$(result.field).scrollIntoView({block:'center'});}});
$('geometry').disabled=false;apply();
})();
