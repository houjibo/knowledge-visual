(function () {
  'use strict';
  const M=window.KVObliqueConstruction,root=document.getElementById('oblique-construction'),ready=document.getElementById('oblique-readiness'),controls=document.getElementById('oblique-controls');
  if(!root||!ready||!controls)return;
  if(!M){ready.textContent='斜二测模型未就绪；请重新加载。原观察、台体自算和练习仍可使用。';return;}
  const $=id=>document.getElementById('oblique-'+id),NS='http://www.w3.org/2000/svg';
  let construction=null,reference=false,feedback='',ruleFeedback='',pending=null;
  controls.innerHTML='<div class="oblique-controls-grid"><label for="oblique-kind">作图任务<select id="oblique-kind"><option value="box">长方体（七个待构点）</option><option value="rectangle">水平矩形（三个待构点）</option></select></label>'+['a','b','c'].map((key,i)=>'<label for="oblique-'+key+'">'+['x方向长 a','y方向宽 b','z方向高 c'][i]+' <output id="oblique-'+key+'-value"></output><input type="range" min="1" max="4" step="0.5" value="'+[4,3,2][i]+'" id="oblique-'+key+'"></label>').join('')+'</div>'+
    '<fieldset><legend>先核轴规则</legend><div class="oblique-controls-grid"><label for="oblique-angle">x′与y′夹角<select id="oblique-angle"><option value="">请选择</option><option value="45">45°</option><option value="135">135°</option><option value="90">90°</option></select></label><label for="oblique-y-scale">沿y方向画原长的<select id="oblique-y-scale"><option value="">请选择</option><option value="0.5">1/2</option><option value="1">1倍</option><option value="0.25">1/4</option></select></label><label for="oblique-xz-scale">沿x/z方向画原长的<select id="oblique-xz-scale"><option value="">请选择</option><option value="1">1倍</option><option value="0.5">1/2</option></select></label></div><button type="button" class="toggle-btn" id="oblique-rules-check">核对规则，开始构造</button><p id="oblique-rule-feedback" class="solid-note" role="status" tabindex="-1"></p></fieldset>'+
    '<p class="solid-note">斜二测是按约定的平行投影作图，与上方正投影三视图、透视旋转不同。原形与直观图使用相同单位比例；沿绘图轴的长度也不同于u/v直角坐标。</p>'+
    '<div class="oblique-plots"><section><h3>原形信息：xy底面与高度</h3><svg id="oblique-source" viewBox="0 0 600 420" role="img" aria-label="原形底面，x与y互相垂直，空间高度由坐标和标注给出"></svg><p id="oblique-source-note" class="solid-note"></p></section><section><h3>斜二测直观图：逐点构造</h3><svg id="oblique-drawing" viewBox="0 0 600 420" role="img" aria-label="斜二测绘图轴、实际尝试及已提交的点和边"></svg><p id="oblique-scale-note" class="solid-note"></p></section></div>'+
    '<p class="solid-note">● 已提交（含给定A）；⊗ 待核；○ 浅紫参考。未完成时是构造线；完成后去辅助轴，长方体用长虚线标遮挡边。参考点线不计入构造。</p>'+
    '<p class="solid-note">本任务约定从y负侧、z正侧观察；135°翻向画法的隐藏角随之改变。<a href="https://www.pep.com.cn/zzggjc/sx2023/jcmkx/jxsj/202307/t20230725_1984520.shtml" target="_blank" rel="noopener noreferrer">人教社画法资料（中职教学设计，仅作方法参考）</a></p>'+
    '<output id="oblique-count" class="solid-note" aria-live="polite"></output><fieldset id="oblique-point-fields" disabled><legend id="oblique-target">先核规则，再放置点</legend><div class="oblique-controls-grid">'+['dx','dy','dz'].map((key,i)=>'<label for="oblique-'+key+'">沿'+['x′','y′','z′'][i]+'的有向长度<input type="text" inputmode="decimal" maxlength="32" id="oblique-'+key+'" aria-describedby="oblique-input-rule oblique-feedback"></label>').join('')+'</div><button type="button" class="toggle-btn" id="oblique-submit">核对并提交本点</button></fieldset>'+
    '<p class="solid-note" id="oblique-input-rule">输入−8至8内的十进制数，可为0或负数；不接受空白或指数写法，误差≤0.001单位。先沿x′走dx，再沿y′走dy，最后沿z′走dz；y′斜向。仅本页保存构造过程，不记录主题完成。</p>'+
    '<label class="solid-note oblique-inline"><input type="checkbox" id="oblique-guides" checked>显示待核点的辅助折线</label><p class="solid-note" id="oblique-attempt-note"></p>'+
    '<div class="toggle-row"><button type="button" class="toggle-btn" id="oblique-reference" disabled>显示参考（不提交点）</button><button type="button" class="toggle-btn" id="oblique-restart" disabled>按当前尺寸重新作图</button><button type="button" class="toggle-btn" id="oblique-reset">重置默认任务</button></div><p id="oblique-feedback" class="solid-note" role="status" tabindex="-1"></p>'+
    '<p id="oblique-nonaxis" class="solid-note"></p><div class="oblique-history-wrap" tabindex="0" role="region" aria-label="已提交点的原坐标、实际绘图轴长度与平面坐标"><table class="oblique-history"><caption>已提交点回看（原始填写保留）</caption><thead><tr><th>点</th><th>原坐标x/y/z</th><th>实际dx/dy/dz</th><th>平面u/v（约）</th></tr></thead><tbody id="oblique-history"></tbody></table></div>';
  controls.disabled=false;ready.textContent='作图区已就绪。先核规则，再逐点构造；看参考不提交点，本有限构造不记录主题完成。';
  function scenario(){return M.scenario({kind:$('kind').value,a:Number($('a').value),b:Number($('b').value),c:Number($('c').value)});}
  function raw(){return Object.fromEntries(['dx','dy','dz'].map(key=>[key,$(key).value]));}
  function pretty(name){return name.replace('1','₁');}
  function fmt(n){return Number(n.toFixed(3));}
  function node(svg,tag,attrs,text){const e=document.createElementNS(NS,tag);for(const [key,value]of Object.entries(attrs||{}))e.setAttribute(key,String(value));if(text!==undefined)e.textContent=text;svg.append(e);return e;}
  function map(p,frame,scale){return [frame.x+p[0]*scale,frame.y-p[1]*scale];}
  function line(svg,a,b,attrs){return node(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#94a3b8','stroke-width':1.5,'vector-effect':'non-scaling-stroke',...attrs});}
  function labels(svg,items,size,radius){
    const occupied=items.map(p=>({x:p.x-radius,y:p.y-radius,w:2*radius,h:2*radius}));
    const overlaps=(a,b)=>a.x<b.x+b.w+2&&a.x+a.w+2>b.x&&a.y<b.y+b.h+2&&a.y+a.h+2>b.y;
    for(const item of items){
      const text=item.text,w=Math.max(size*.7,text.length*size*.65),h=size*1.2;let chosen;
      for(const distance of [1,1.8,2.7,3.7])for(const [dx,dy]of [[1,-1],[-1,-1],[1,1],[-1,1],[0,-1],[0,1]]){
        const x=item.x+(dx>0?radius+size*.2:dx<0?-radius-size*.2-w:-w/2)*distance,y=item.y+dy*(radius+size*.5)*distance-(dy<0?h:0),box={x,y,w,h};
        if(!chosen&&x>=4&&x+w<=596&&y>=4&&y+h<=416&&!occupied.some(b=>overlaps(box,b)))chosen=box;
      }
      if(!chosen)chosen={x:Math.max(4,Math.min(596-w,item.x+radius+4)),y:Math.max(4,Math.min(416-h,item.y-h-radius)),w,h};
      occupied.push(chosen);node(svg,'text',{x:chosen.x,y:chosen.y+size,'font-size':size,fill:item.color||'#e2e8f0','data-role':'point-label'},text);
    }
  }
  function drawSource(s,layout,size,radius){
    const svg=$('source');svg.replaceChildren();const p=v=>map(v,layout.left,layout.scale),points=M.points(s).slice(0,4);
    line(svg,p([0,0]),p([s.a+.6,0]),{'data-axis':'x'});line(svg,p([0,0]),p([0,s.b+.6]),{'data-axis':'y'});
    node(svg,'text',{x:p([s.a+.6,0])[0]-size,y:p([s.a+.6,0])[1]-size*.4,'font-size':size,fill:'#cbd5e1'},'x');node(svg,'text',{x:p([0,s.b+.6])[0]+size*.3,y:p([0,s.b+.6])[1]+size,'font-size':size,fill:'#cbd5e1'},'y');
    for(const [a,b]of [[0,1],[1,2],[2,3],[3,0]])line(svg,p(points[a].source),p(points[b].source),{stroke:'#38bdf8','stroke-width':2,'data-role':'source-edge'});
    const names=[];for(const point of points){const [x,y]=p(point.source);node(svg,'circle',{cx:x,cy:y,r:radius,fill:'#38bdf8','data-role':'source','data-name':point.name});names.push({x,y,text:point.name});}labels(svg,names,size,radius);
    $('source-note').textContent='a='+s.a+'，b='+s.b+'；'+(s.kind==='box'?'长方体高度c='+s.c+'，上底点的z坐标为c。':'水平矩形的z坐标均为0。');
  }
  function drawActual(s,layout,size,radius,attempt){
    const svg=$('drawing');svg.replaceChildren();
    if(!construction){node(svg,'text',{x:300,y:200,'text-anchor':'middle','font-size':size,fill:'#cbd5e1'},'先核对轴规则，再逐点作图');$('scale-note').textContent='规则未确认，不显示已完成的直观图。';return;}
    const theta=construction.theta,p=v=>map(v,layout.right,layout.scale),origin=p([0,0]);
    if(!construction.complete)for(const [key,draw]of [['x',[s.a+.6,0,0]],['y',[0,(s.b+.6)/2,0]],...(s.kind==='box'?[['z',[0,0,s.c+.6]]]:[])]){
      const end=p(M.compose(draw,theta));line(svg,origin,end,{'data-role':'axis','data-axis':key,stroke:'#64748b'});node(svg,'text',{x:end[0]+(key==='x'?-size:size*.25),y:end[1]+(key==='x'?-size*.4:size),'font-size':size,fill:'#cbd5e1'},key+'′');
    }
    const names=[];
    if(reference){const refs=M.reference(s,theta),edges=M.edges({scenario:s,theta,accepted:refs,complete:true});for(const edge of edges)line(svg,p(refs[edge.a].point),p(refs[edge.b].point),{stroke:'#c4b5fd',opacity:.65,'stroke-dasharray':edge.hidden?'7 4 2 4':'2 4','data-role':'reference-edge','data-edge':edge.key});for(const point of refs){const [x,y]=p(point.point);node(svg,'circle',{cx:x,cy:y,r:radius+2,fill:'none',stroke:'#c4b5fd','stroke-width':1.5,'vector-effect':'non-scaling-stroke','data-role':'reference','data-name':point.name});if(!construction.accepted.some(a=>a.name===point.name))names.push({x,y,text:pretty(point.name)+'参考',color:'#c4b5fd'});}}
    for(const edge of M.edges(construction))line(svg,p(construction.accepted[edge.a].point),p(construction.accepted[edge.b].point),{stroke:construction.complete?'#34d399':'#38bdf8','stroke-width':2,'stroke-dasharray':edge.hidden?'7 5':'none','data-role':'edge','data-edge':edge.key,'data-hidden':edge.hidden});
    if(attempt&&attempt.valid){
      const [dx,dy,dz]=attempt.values,path=[[0,0],M.compose([dx,0,0],theta),M.compose([dx,dy,0],theta),M.compose([dx,dy,dz],theta)].map(p);
      if($('guides').checked)node(svg,'polyline',{points:path.map(v=>v.join(',')).join(' '),fill:'none',stroke:'#fbbf24','stroke-dasharray':'3 4','stroke-width':1.5,'vector-effect':'non-scaling-stroke','data-role':'guide'});
      const [x,y]=p(attempt.point);node(svg,'circle',{cx:x,cy:y,r:radius+1,fill:'#0f172a',stroke:'#fbbf24','stroke-width':2,'vector-effect':'non-scaling-stroke','data-role':'attempt','data-target':attempt.target.name});line(svg,[x-radius,y-radius],[x+radius,y+radius],{stroke:'#fbbf24','data-role':'attempt-mark'});line(svg,[x-radius,y+radius],[x+radius,y-radius],{stroke:'#fbbf24','data-role':'attempt-mark'});names.push({x,y,text:'待核'+pretty(attempt.target.name),color:'#fbbf24'});
    }
    for(const point of construction.accepted){const [x,y]=p(point.point);node(svg,'circle',{cx:x,cy:y,r:radius,fill:'#38bdf8','data-role':'accepted','data-name':point.name,'data-dx':point.draw[0],'data-dy':point.draw[1],'data-dz':point.draw[2]});names.push({x,y,text:pretty(point.name)});}labels(svg,names,size,radius);
    const unit=document.createElement('span');unit.setAttribute('aria-hidden','true');unit.className='oblique-unit-bar';unit.style.width=(layout.scale*(svg.getBoundingClientRect().width||600)/600)+'px';$('scale-note').replaceChildren(unit,document.createTextNode('1单位；θ='+theta+'°。两图同尺度，沿y原长减半、x/z保持。'+(construction.complete?'完成后已去辅助轴，长虚线为遮挡边。':'')));
  }
  function render(){
    const s=scenario(),theta=construction?construction.theta:45,attempt=construction&&!construction.complete?M.inspect(construction,raw()):null,extra=(construction?construction.accepted.map(p=>p.point):[]).concat(attempt&&attempt.valid?[attempt.point]:[]),layout=M.layout(s,theta,extra),width=$('drawing').getBoundingClientRect().width||600,size=Math.max(16,13*600/width),radius=Math.max(4,4*600/width);
    for(const key of ['a','b','c'])$(key+'-value').textContent=s[key];$('c').disabled=s.kind==='rectangle';
    drawSource(s,layout,size,radius);drawActual(s,layout,size,radius,attempt);
    const count=M.points(s).length-1,done=construction?construction.accepted.length-1:0,target=construction&&!construction.complete?M.points(s)[construction.cursor]:null;
    $('count').textContent=construction&&construction.complete?'本有限'+(s.kind==='box'?'长方体':'矩形')+'构造已完成：'+done+'/'+count+'。主题完成仍按原练习规则。':'已提交 '+done+'/'+count+' 个待构点（A为给定原点）。';
    $('target').textContent=target?'构造 '+pretty(target.name)+'，原坐标 ('+target.source.join(', ')+')':'先核规则或回看本次构造';
    $('rules-check').disabled=Boolean(construction);$('rules-check').textContent=construction?'规则已确认':'核对规则，开始构造';
    $('point-fields').disabled=!construction||construction.complete;$('dz').disabled=!construction||construction.complete||s.kind==='rectangle';
    $('reference').disabled=!construction;$('restart').disabled=!construction;$('reference').textContent=reference?'隐藏参考（不改进度）':'显示参考（不提交点）';
    $('feedback').textContent=feedback;$('rule-feedback').textContent=ruleFeedback;
    $('attempt-note').textContent=attempt&&attempt.valid?'当前待核'+pretty(attempt.target.name)+'的平面位置约('+attempt.point.map(fmt).join(', ')+')；辅助折线只作尝试，不算已提交边。':'输入有效长度后显示待核点；过大尝试会缩小两图，可清空后重试。';
    if(construction){const d=M.diagonal(s,theta);$('nonaxis').textContent='底面对角线原长约'+fmt(d.original)+'，直观图长约'+fmt(d.projected)+'；一般长度/角度不保持，不能把所有线段一律减半。水平投影面积约'+fmt(d.area)+'平方单位。';}else $('nonaxis').textContent='沿轴的长度规则不推广到一般斜线，规则确认后可比较底面对角线。';
    const table=$('history');table.replaceChildren();for(const point of construction?construction.accepted:[]){const row=document.createElement('tr');for(const text of [pretty(point.name),point.source.join(' / '),point.raw.join(' / '),point.point.map(fmt).join(' / ')]){const cell=document.createElement('td');cell.textContent=text;row.append(cell);}table.append(row);}
  }
  function invalidate(message){construction=null;reference=false;feedback=message;ruleFeedback='规则或任务已变化，请重新核对。';for(const key of ['dx','dy','dz'])$(key).removeAttribute('aria-invalid');if($('kind').value==='rectangle')$('dz').value='0';render();}
  for(const key of ['kind','a','b','c'])$(key).addEventListener('input',()=>invalidate('尺寸或任务已变化，旧确认点与完成状态已清除；保留填写供重算。'));
  for(const key of ['angle','y-scale','xz-scale'])$(key).addEventListener('change',()=>{for(const id of ['angle','y-scale','xz-scale'])$(id).removeAttribute('aria-invalid');invalidate('轴规则已变化，旧确认构造失效，请重新核对。');});
  $('rules-check').addEventListener('click',()=>{
    const result=M.rules({angle:$('angle').value,yScale:$('y-scale').value,xzScale:$('xz-scale').value}),ids={angle:'angle',yScale:'y-scale',xzScale:'xz-scale'};
    for(const [key,ok]of Object.entries(result.parts))$(ids[key]).setAttribute('aria-invalid',String(!ok));
    if(!result.passed){construction=null;reference=false;ruleFeedback='轴角：'+(result.parts.angle?'相符':'选45°或135°')+'；y方向：'+(result.parts.yScale?'相符':'须为原长1/2')+'；x/z方向：'+(result.parts.xzScale?'相符':'须保持原长')+'。错误规则不确认构造。';render();$(ids[Object.keys(result.parts).find(k=>!result.parts[k])]).focus();return;}
    construction=M.start(scenario(),Number($('angle').value));reference=false;feedback='A为给定原点，请自行构造其余点；只有核对正确才提交。';ruleFeedback='规则相符，绘图轴已确认。';if(scenario().kind==='rectangle')$('dz').value='0';render();$('dx').focus();
  });
  for(const key of ['dx','dy','dz'])$(key).addEventListener('input',()=>{feedback='';for(const id of ['dx','dy','dz'])$(id).removeAttribute('aria-invalid');render();});
  $('submit').addEventListener('click',()=>{
    const result=M.submit(construction,raw());
    if(!result.result.valid){feedback=result.result.message;render();if(result.result.invalid.length){$(result.result.invalid[0]).setAttribute('aria-invalid','true');$(result.result.invalid[0]).focus();}return;}
    if(!result.result.passed){feedback=['dx','dy','dz'].map((key,i)=>['x′长度','y′长度（原y的一半）','z′长度'][i]+'：'+(result.result.parts[key]?'相符':'请核对')).join('；')+'。本点未提交，构造不推进。';for(const key of ['dx','dy','dz'])$(key).setAttribute('aria-invalid',String(!result.result.parts[key]));render();$('feedback').focus();return;}
    const name=result.result.target.name;construction=result.state;feedback='已提交'+pretty(name)+'；'+(construction.complete?'本有限构造完成，可回看长度与线型，不写主题完成。':'继续构造下一点。');for(const key of ['dx','dy','dz']){$(key).value=key==='dz'&&scenario().kind==='rectangle'?'0':'';$(key).removeAttribute('aria-invalid');}render();if(construction.complete)$('feedback').focus();else $('dx').focus();
  });
  $('guides').addEventListener('change',render);
  $('reference').addEventListener('click',()=>{reference=!reference;feedback=reference?'已显示浅紫参考点线，未提交任何点，构造进度不变。':'参考已隐藏，构造进度保持。';render();});
  $('restart').addEventListener('click',()=>{if(!construction)return;construction=M.start(scenario(),construction.theta);reference=false;feedback='已按当前尺寸和合法规则重新作图。';for(const key of ['dx','dy','dz']){$(key).value=key==='dz'&&scenario().kind==='rectangle'?'0':'';$(key).removeAttribute('aria-invalid');}render();$('dx').focus();});
  $('reset').addEventListener('click',()=>{$('kind').value='box';for(const [key,value]of Object.entries({a:4,b:3,c:2}))$(key).value=value;for(const key of ['angle','y-scale','xz-scale','dx','dy','dz']){$(key).value='';$(key).removeAttribute('aria-invalid');}$('guides').checked=true;invalidate('已重置默认长方体，请重新核规则。');$('angle').focus();});
  function schedule(){if(pending!==null)return;pending=requestAnimationFrame(()=>{pending=null;if(root.open)render();});}
  root.addEventListener('toggle',schedule);if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(schedule);observer.observe($('source'));observer.observe($('drawing'));}else window.addEventListener('resize',schedule);
  render();
})();
