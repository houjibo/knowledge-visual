(function(){
'use strict';
const root=document.getElementById('vector-addition-laws');if(!root)return;
const M=window.KVVectorAdditionLaws,$=id=>document.getElementById('laws-'+id);
if(!M){$('status').textContent='加法任务模型不可用，本任务禁止核对。原线性演示、数量积与练习仍可从上方入口使用。';return;}
const geometry=['task','origin','ax','ay','bx','by','cx','cy'],answers=['lx','ly','rx','ry','equal','law'];
const ns='http://www.w3.org/2000/svg',colors={a:'#185bb1',b:'#b32b50',c:'#926000','−a':'#185bb1','−b':'#b32b50','−c':'#926000'};
let scene=null,dirty=false;
function fmt(p){return '('+p.x+', '+p.y+')';}
function clearConfirmation(message){$('feedback').dataset.confirmed='false';$('feedback').textContent=message||'作答已修改，需重新核对。';}
function clearAnswers(){for(const id of answers)$(id).value='';for(const e of root.querySelectorAll('[name="laws-reason"]'))e.checked=false;clearConfirmation('几何已应用；请分别预测两侧结果、判断当前等式和一般规律，再选择依据。');}
function raw(){return Object.fromEntries(geometry.map(id=>[id,$(id).value]));}
function el(tag,attrs,parent,text){const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs||{}))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e;}
function draw(svg,segments,side){
 svg.replaceChildren();const B=scene.bounds,sc=B.scale,xy=p=>({x:180+(p.x-B.center.x)*sc,y:150-(p.y-B.center.y)*sc});
 svg.dataset.unit=sc;svg.dataset.centerX=B.center.x;svg.dataset.centerY=B.center.y;
 const defs=el('defs',{},svg);
 for(const [name,color]of Object.entries({a:'#185bb1',b:'#b32b50',c:'#926000',group:'#7038a6',result:'#207344'})){
  const m=el('marker',{id:'laws-'+side+'-'+name,viewBox:'0 0 8 8',refX:7,refY:4,markerWidth:6,markerHeight:6,orient:'auto',markerUnits:'userSpaceOnUse'},defs);el('path',{d:'M 0 0 L 8 4 L 0 8 z',fill:color},m);
 }
 const grid=el('g',{'aria-hidden':'true'},svg);const step=Math.max(B.maxX-B.minX,B.maxY-B.minY)>12?2:1;
 for(let x=Math.ceil(B.minX/step)*step;x<=B.maxX;x+=step){const p=xy({x,y:0});el('line',{x1:p.x,y1:30,x2:p.x,y2:270,stroke:x===0?'#7d8ba0':'#e3eaf3','stroke-width':x===0?1.5:1},grid);if(x% (step*2)===0)el('text',{x:p.x,y:287,'text-anchor':'middle','font-size':11,fill:'#4b5a6f'},grid,x);}
 for(let y=Math.ceil(B.minY/step)*step;y<=B.maxY;y+=step){const p=xy({x:0,y});el('line',{x1:30,y1:p.y,x2:330,y2:p.y,stroke:y===0?'#7d8ba0':'#e3eaf3','stroke-width':y===0?1.5:1},grid);if(y%(step*2)===0)el('text',{x:25,y:p.y+4,'text-anchor':'end','font-size':11,fill:'#4b5a6f'},grid,y);}
 el('text',{x:335,y:287,'font-size':11},grid,'x');el('text',{x:12,y:18,'font-size':11},grid,'y');
 function segment(s,kind,index){
  const p=xy(s.a),q=xy(s.b),isGroup=!Object.hasOwn(colors,s.name),key=kind==='result'?'result':isGroup?'group':s.name.replace('−',''),color=kind==='result'?'#207344':colors[s.name]||'#7038a6';
  const data={'data-kind':kind,'data-index':index,'data-name':s.name,'data-ax':s.a.x,'data-ay':s.a.y,'data-bx':s.b.x,'data-by':s.b.y};
  if(s.zero){el('circle',{...data,cx:p.x,cy:p.y,r:kind==='skeleton'?3:5,fill:'white',stroke:color,'stroke-width':2,'data-zero':'true'},svg);return;}
  el('line',{...data,x1:p.x,y1:p.y,x2:q.x,y2:q.y,stroke:color,'stroke-width':kind==='skeleton'?1.5:kind==='result'?2.5:3.5,'stroke-dasharray':kind==='result'?'7 4':isGroup?'10 3':'none','marker-end':'url(#laws-'+side+'-'+key+')',opacity:kind==='skeleton'?.55:1},svg);
 }
 // The shortcut groups overlay the unchanged thin source skeleton at their true endpoints.
 if(scene.config.task==='associative'||side==='left')scene.skeleton.forEach((s,i)=>segment(s,'skeleton',i));
 segments.forEach((s,i)=>segment(s,'path',i));
 if($('show-result').checked){const v=side==='left'?scene.l:scene.r;segment({name:'合向量',a:scene.o,b:segments.at(-1).b,zero:v.x===0&&v.y===0},'result',0);}
 const p=xy(scene.o),end=segments.at(-1).b,q=xy(end),same=scene.o.x===end.x&&scene.o.y===end.y;
 el('circle',{cx:p.x,cy:p.y,r:3,fill:'#25354b'},svg);el('text',{x:p.x+7,y:p.y-9,'font-size':13,fill:'#25354b'},svg,same?'O=E':'O');
 if(!same){el('circle',{cx:q.x,cy:q.y,r:3,fill:'#25354b'},svg);el('text',{x:q.x+7,y:q.y-9,'font-size':13,fill:'#25354b'},svg,'E');}
}
function render(){
 $('source').textContent='已应用：O='+fmt(scene.o)+'；a='+fmt(scene.a)+'，b='+fmt(scene.b)+'，c='+fmt(scene.c)+(scene.config.task==='commutative'||scene.config.task==='subtractOrder'?'（本任务c未参与）':'')+'。';
 for(const side of ['left','right']){
  $(side+'-title').textContent=(side==='left'?'左：':'右：')+scene.task[side];draw($(side),scene[side],side);
  $(side+'-legend').textContent='依次路径：'+scene[side].map(s=>s.name+(s.zero?'（零向量，无确定方向）':'')).join(' → ')+(scene.skeleton.length?'。蓝a、红b、棕c（负号见路径名）；紫色虚线为分组快捷段，细线保留原顺序。':'。蓝色a、红色b（负号见路径名）。');
 }
 const coords=side=>scene[side].map(s=>s.name+': '+fmt(s.a)+' → '+fmt(s.b)+'，位移'+fmt(s.v)).join('\n');
 $('reference-text').textContent='左侧 '+scene.task.left+'\n'+coords('left')+'\n右侧 '+scene.task.right+'\n'+coords('right')+'\n左合向量='+fmt(scene.l)+'；右合向量='+fmt(scene.r)+'；当前'+(scene.equal?'相等':'不相等')+'。\n所述等式'+(scene.task.law?'对任意平面自由向量成立。':'不对所有平面自由向量成立。')+'\n'+M.reasons[scene.task.reason]+'\n同一公共起点可以比较终点；平移公共起点后合向量分量不变。长度相等或某次相等不足以证明一般律。参考仅供观察，不提交作答、不记录完成。';
}
function markDirty(){dirty=true;$('check').disabled=true;clearConfirmation('几何草稿未应用；旧确认已撤销。请先应用有效输入，再对新图作答。');$('status').textContent='草稿未应用；图形和参考仍显示上次已应用的几何，暂不能核对。';}
function apply(){
 const next=M.snapshot(raw());if(!next.ok){dirty=true;$('check').disabled=true;clearConfirmation('几何草稿无效，不能核对旧场景。');$('status').textContent=next.message;$(next.field).focus();return;}
 scene=next;dirty=false;clearAnswers();render();$('observation').hidden=false;$('answers').disabled=false;$('check').disabled=false;$('status').textContent='加法任务已就绪；下图显示已应用的几何。修改输入后须重新应用；本任务不写主题完成。';root.dataset.ready='true';
}
for(const [key,value]of Object.entries(M.reasons)){const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='laws-reason';input.value=key;input.id='laws-reason-'+key;label.append(input,document.createTextNode(value));$('reasons').append(label);}
for(const id of geometry)$(id).addEventListener(['task','origin'].includes(id)?'change':'input',markDirty);
$('apply').addEventListener('click',apply);
$('answers').addEventListener('input',()=>clearConfirmation());$('answers').addEventListener('change',()=>clearConfirmation());
$('show-result').addEventListener('change',()=>{if(scene)render();});
$('check').addEventListener('click',()=>{
 if(dirty||!scene)return;
 const values=Object.fromEntries(answers.map(id=>[id,$(id).value]));values.reason=root.querySelector('[name="laws-reason"]:checked')?.value||'';
 const result=M.grade(scene,values);$('feedback').textContent=result.message;$('feedback').dataset.confirmed=String(result.ok);
 if(!result.ok){const target=result.field==='reason'?$('reason-'+scene.task.reason):$(result.field);target.focus();}
});
$('geometry').disabled=false;apply();
})();
