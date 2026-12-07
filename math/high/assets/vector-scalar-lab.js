(function(){
'use strict';
const root=document.getElementById('vector-scalar-properties');if(!root)return;const $=id=>document.getElementById('scalar-'+id),M=window.KVVectorScalar;
if(!M){$('status').textContent='数乘性质模型未能加载，本任务不能核对；上方线性演示及加法、基本定理、数量积仍独立可用。';return;}
const geometry=['task','origin','ax','ay','bx','by','lambda','mu'],answers=['lx','ly','rx','ry','equal','law','reason'];let scene=null,dirty=false;
function confirm(message='作答已修改，请重新核对。'){$('feedback').dataset.confirmed='false';$('feedback').textContent=message;}
function dirtyInput(){dirty=true;$('check').disabled=true;confirm('几何草稿未应用，旧确认已撤销。');$('status').textContent='草稿未应用：图和参考仍是上次已应用的输入，暂不能核对。';}
function choices(){$('choice-reason').textContent=$('reason').selectedOptions[0]?.textContent||'请选择';}
function draw(svg,segments,result,side){
 const ns='http://www.w3.org/2000/svg',el=(tag,attrs,parent,text)=>{const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;parent.append(e);return e;};svg.replaceChildren();const f=scene.fit,xy=v=>[180+(v[0]-f.cx)*f.unit,150-(v[1]-f.cy)*f.unit];svg.dataset.unit=f.unit;svg.dataset.centerX=f.cx;svg.dataset.centerY=f.cy;
 const defs=el('defs',{},svg);let index=0;const span=Math.max(280/f.unit,220/f.unit),raw=Math.max(1,span/6),power=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].find(n=>n*power>=raw)*power;
 for(let x=Math.ceil((f.cx-140/f.unit)/step)*step;x<=f.cx+140/f.unit;x+=step){const px=xy([x,0])[0];el('line',{x1:px,y1:40,x2:px,y2:260,stroke:x===0?'#7d8ba0':'#e3eaf3'},svg);el('text',{x:px,y:283,'text-anchor':'middle','font-size':12,fill:'#44546a'},svg,x);}
 for(let y=Math.ceil((f.cy-110/f.unit)/step)*step;y<=f.cy+110/f.unit;y+=step){const py=xy([0,y])[1];el('line',{x1:40,y1:py,x2:320,y2:py,stroke:y===0?'#7d8ba0':'#e3eaf3'},svg);el('text',{x:35,y:py+4,'text-anchor':'end','font-size':12,fill:'#44546a'},svg,y);}
 el('text',{x:340,y:283,'font-size':13},svg,'x');el('text',{x:12,y:20,'font-size':13},svg,'y');
 function arrow(s){const p=xy(s.a),q=xy(s.b),color={a:'#185bb1',b:'#b32b50',middle:'#926000',result:'#207344'}[s.color],data={'data-kind':s.kind,'data-name':s.name,'data-ax':s.a[0],'data-ay':s.a[1],'data-bx':s.b[0],'data-by':s.b[1]},thin=s.kind==='given'||s.kind==='intermediate';
 if(M.same(s.a,s.b)){el('circle',{...data,cx:p[0],cy:p[1],r:thin?4:5,fill:'white',stroke:color,'stroke-width':2,'data-zero':'true'},svg);return;}
 const id='scalar-'+side+'-head-'+index++,head=Math.min(7,Math.hypot(q[0]-p[0],q[1]-p[1])/3),m=el('marker',{id,viewBox:'0 0 8 8',refX:8,refY:4,markerWidth:head,markerHeight:head,orient:'auto',markerUnits:'userSpaceOnUse'},defs);el('path',{d:'M 0 0 L 8 4 L 0 8 z',fill:color},m);
 el('line',{...data,x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:color,'stroke-width':thin?1.5:3,'stroke-dasharray':thin?'4 4':s.kind==='result'?'7 4':'none','marker-end':'url(#'+id+')'},svg);
 }
 if($('show-reference').checked)scene.given.forEach(arrow);
 for(const s of segments)if(s.kind!=='intermediate'||$('show-reference').checked)arrow(s);
 arrow({name:'本侧结果',a:scene.o,b:M.add(scene.o,result),kind:'result',color:'result'});
 const o=xy(scene.o),end=xy(M.add(scene.o,result)),label=(p,text)=>el('text',{x:p[0]+(p[0]>280?-7:7),y:p[1]-8,'text-anchor':p[0]>280?'end':'start','font-size':14,fill:'#24354a'},svg,text);el('circle',{cx:o[0],cy:o[1],r:2.5,fill:'#24354a'},svg);label(o,M.same(result,[0,0])?'O=E':'O');if(!M.same(result,[0,0]))label(end,'E');
}
function render(){
 $('source').textContent='已应用：'+M.tasks[scene.task]+'；O='+M.text(scene.o)+'，a='+M.text(scene.a)+'，b='+M.text(scene.b)+'，λ='+M.format(scene.lambda)+'，μ='+M.format(scene.mu)+(scene.task==='vectorSum'||scene.task==='missingTerm'?'（μ在此任务不参与）':'（b在此任务不参与）')+'。';
 $('left-title').textContent=M.tasks[scene.task].split(' = ')[0];$('right-title').textContent=M.tasks[scene.task].split(' = ')[1];draw($('left'),scene.left,scene.L,'left');draw($('right'),scene.right,scene.R,'right');
 $('construction').textContent=scene.task==='associative'?'左图橙色细虚线是中间μa，蓝色实线是对它再次伸缩的最终λ(μa)；二者都从O出发，不能首尾相加。右图直接伸缩(λμ)a。':scene.task==='scalarSum'?'左图按λ+μ伸缩a；右图蓝λa与红μa首尾相接。负系数反向，和为零时可以抵消。':scene.task==='vectorSum'?'左图橙色细虚线先构造a+b，再从O伸缩成蓝色λ(a+b)；右图蓝λa与红λb首尾相接。':'左图先合再伸缩；右图只伸缩第一项，红色第二项b故意未乘λ。它是待判断的错误类比，不当一般分配律。';
 const path=(title,segments,result)=>title+'\n'+segments.map(s=>s.name+'：'+M.text(s.a)+' → '+M.text(s.b)+'；位移'+M.text(s.v)).join('\n')+'\n本侧结果='+M.text(result)+'（终点−O）';
 $('coordinates').textContent=path('左侧',scene.left,scene.L)+'\n\n'+path('右侧',scene.right,scene.R);
 $('reference-text').textContent='左结果='+M.text(scene.L)+'，右结果='+M.text(scene.R)+'。当前'+(scene.equal?'相等':'不相等')+'，所述一般等式'+(scene.law?'成立':'不成立')+'。\n'+M.reasons[scene.reason]+'\n参考不填答案、不作确认、不记录完成。';
}
function apply(){const next=M.snapshot(Object.fromEntries(geometry.map(k=>[k,$(k).value])));if(!next.ok){dirtyInput();$('status').textContent=next.message;$(next.field).focus();return;}scene=next;dirty=false;for(const k of answers)$(k).value='';choices();confirm('已应用几何，请先预测两侧结果，再分别判断当前和一般等式并说明。');$('answers').disabled=false;$('check').disabled=false;$('observation').hidden=false;render();$('status').textContent='数乘性质任务已就绪；修改几何后须重新应用。本任务不保存作答、不写主题完成。';root.dataset.ready='true';}
for(const[k,label]of Object.entries(M.reasons)){const e=document.createElement('option');e.value=k;e.textContent=label;$('reason').append(e);}
for(const[k,p]of Object.entries(M.presets)){const e=document.createElement('option');e.value=k;e.textContent=p.name;$('preset').append(e);}
$('preset').value='fraction';$('preset').addEventListener('change',()=>{const p=M.presets[$('preset').value];if(p)for(const k of geometry.filter(k=>k!=='origin'))$(k).value=p[k];dirtyInput();});
for(const k of geometry)$(k).addEventListener(k==='task'||k==='origin'?'change':'input',()=>{$('preset').value='';dirtyInput();});
$('apply').addEventListener('click',apply);$('answers').addEventListener('input',()=>confirm());$('answers').addEventListener('change',()=>{choices();confirm();});$('show-reference').addEventListener('change',()=>{if(scene)render();});
$('check').addEventListener('click',()=>{if(dirty||!scene)return;const r=M.grade(scene,Object.fromEntries(answers.map(k=>[k,$(k).value])));$('feedback').textContent=r.message;$('feedback').dataset.confirmed=String(r.ok);if(!r.ok){$(r.field).focus();$(r.field).scrollIntoView({block:'center'});}});
function sizeLabels(){for(const id of ['left','right']){const e=$(id),w=e.getBoundingClientRect().width;if(w>0)e.style.setProperty('--scalar-label-font',Math.max(12,Math.ceil(12*360/(w-2)))+'px');}}
if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(sizeLabels);for(const id of ['left','right'])observer.observe($(id));}window.addEventListener('resize',sizeLabels);
$('geometry').disabled=false;apply();sizeLabels();
})();
