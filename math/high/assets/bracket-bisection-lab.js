(function(){
 const m=window.KVBracketBisectionModel,get=n=>document.getElementById(`bisect-${n}`),NS='http://www.w3.org/2000/svg';
 const initial=['midpoint','precision','domain','halve','zero','bracket','endpoint'];
 let order=[...initial],flowValid=false,config=null,state=null,rows=[];
 const actionLabels={zero:'零值返回',precision:'精度返回',left:'保留左半',right:'保留右半'};
 function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
 function feedback(name,r){get(name).hidden=false;get(name).className=`bisect-feedback ${r.status}`;get(name).textContent=r.feedback;}
 function renderOrder(){
  get('flow-order').replaceChildren();
  for(const [i,id]of order.entries()){
   const node=m.nodes.find(n=>n.id===id),li=document.createElement('li');li.dataset.node=id;li.append(document.createTextNode(node.label));
   for(const [direction,label]of [[-1,'上移'],[1,'下移']]){const button=document.createElement('button');button.type='button';button.className='btn';button.textContent=label;button.dataset.node=id;button.dataset.move=direction;button.setAttribute('aria-label',`${label}：${node.label}`);button.disabled=i+direction<0||i+direction>=order.length;li.append(button);}
   get('flow-order').append(li);
  }
 }
 get('flow-order').addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;const id=button.dataset.node,index=order.indexOf(id),direction=Number(button.dataset.move);[order[index],order[index+direction]]=[order[index+direction],order[index]];invalidateFlow();renderOrder();
  const target=get('flow-order').querySelector(`button[data-node="${id}"][data-move="${direction}"]:not(:disabled)`)||get('flow-order').querySelector(`button[data-node="${id}"]:not(:disabled)`);if(target)target.focus();
 });
 function invalidateFlow(){flowValid=false;state=null;rows=[];get('history').replaceChildren();get('flow-feedback').hidden=true;get('flow-result').hidden=true;get('step-feedback').hidden=true;get('current').textContent='流程已改变，请重新核对后开始。';drawGraph();}
 for(const name of ['bound','side'])get(name).addEventListener('change',invalidateFlow);
 function sourceChanged(){config=null;state=null;rows=[];get('condition').value='';get('interval-feedback').hidden=true;get('step-feedback').hidden=true;get('current').textContent='区间或精度已改变，请重新核对区间。';clearStep();get('history').replaceChildren();get('graph-layer').replaceChildren();}
 for(const name of ['family','a','b','epsilon'])get(name).addEventListener('input',sourceChanged);
 get('condition').addEventListener('change',()=>{config=null;state=null;rows=[];get('history').replaceChildren();get('interval-feedback').hidden=true;get('step-feedback').hidden=true;get('current').textContent='请核对新的条件判断后开始。';get('graph-layer').replaceChildren();});
 function clearStep(){for(const n of ['mid','sign','action'])get(n).value='';}
 get('check-interval').addEventListener('click',()=>{
  const candidate=m.analyse(get('family').value,get('a').value,get('b').value,get('epsilon').value),r=m.checkInterval(candidate,get('condition').value);feedback('interval-feedback',r);config=r.status==='correct'?candidate:null;state=null;rows=[];clearStep();get('history').replaceChildren();
  if(config){get('current').textContent=config.kind==='endpoint'?`返回端点 ${m.format(config.root)}，其函数值为零。`:config.fa!==undefined?`f(a)≈${m.format(config.fa)}，f(b)≈${m.format(config.fb)}。${config.kind==='opposite'?'核对流程后可开始。':'本实验不启动此区间。'}`:config.feedback;}
  else get('current').textContent='区间条件尚未核对通过。';drawGraph();
 });
 function flowDiagram(){
  const svg=get('flow-svg');svg.replaceChildren();
  const defs=el('defs',{}),marker=el('marker',{id:'bisect-flow-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});marker.append(el('path',{d:'M0 0 L10 5 L0 10z',fill:'#fff'}));defs.append(marker);svg.append(defs);
  const line=(d)=>svg.append(el('path',{d,fill:'none',stroke:'#fff','stroke-width':1.5,'marker-end':'url(#bisect-flow-arrow)'}));
  const text=(x,y,lines)=>{const t=el('text',{x,y,fill:'#fff','font-size':12,'text-anchor':'middle'});lines.forEach((s,i)=>t.append(el('tspan',{x,dy:i?16:0},s)));svg.append(t);};
  const labels=[['条件与连续性有效？'],['端点函数值为零？'],['端点异号？'],['计算 c=(a+b)/2','和 f(c)'],['f(c)=0？'],['(b−a)/2≤ε？'],['f(a)、f(c) 异号？']];
  labels.forEach((ls,i)=>{const y=45+i*90;if(i===3)svg.append(el('rect',{x:65,y:y-25,width:190,height:50,fill:'#33365d',stroke:'#ffd200'}));else svg.append(el('path',{d:`M160 ${y-28} L250 ${y} L160 ${y+28} L70 ${y}Z`,fill:'#33365d',stroke:'#ffd200'}));text(160,y-(ls.length>1?5:0),ls);if(i<6)line(`M160 ${y+28} V${y+62}`);});
  for(const [i,label]of [[0,'否：停止，重选区间'],[1,'是：返回端点'],[2,'否：本流程不启动'],[4,'是：返回 c'],[5,'是：返回 c 和误差界']]){const y=45+i*90;line(`M250 ${y} H330`);svg.append(el('rect',{x:330,y:y-20,width:180,height:40,fill:'#2c4161',stroke:'#aaa'}));text(420,y+4,[label]);}
  ['是','否','是','', '否','否'].forEach((label,i)=>{if(label)text(174,45+i*90+48,[label]);});
  line('M250 585 H330');svg.append(el('rect',{x:330,y:565,width:180,height:40,fill:'#2c4161',stroke:'#aaa'}));text(420,589,['是：保留 [a,c]']);
  line('M160 613 V660 H330');svg.append(el('rect',{x:330,y:640,width:180,height:40,fill:'#2c4161',stroke:'#aaa'}));text(420,664,['否：保留 [c,b]']);
  line('M510 585 H530 V315 H255');line('M510 660 H530 V585');
 }
 get('check-flow').addEventListener('click',()=>{const r=m.checkFlow(order,get('bound').value,get('side').value);feedback('flow-feedback',r);flowValid=r.status==='correct';get('flow-result').hidden=!flowValid;if(flowValid)flowDiagram();});
 get('start').addEventListener('click',()=>{
  if(!flowValid||!config||config.kind!=='opposite'){feedback('step-feedback',{status:'incomplete',feedback:'须先核对连续且异号的区间，以及指定流程；端点根可直接返回。'});return;}
  state=m.begin(config);rows=[];get('history').replaceChildren();get('step-feedback').hidden=true;clearStep();renderCurrent();drawGraph();
 });
 function renderCurrent(){if(!state)return;get('current').textContent=state.done?`本次返回 ${m.format(state.root)}；${state.error===0?'当前数值核对为零值。':`含根区间给出的位置误差界 ${m.format(state.error)}。`}`:`当前 [${m.format(state.a)}, ${m.format(state.b)}]；f(a)≈${m.format(state.fa)}，f(b)≈${m.format(state.fb)}；半区间长度 ${m.format((state.b-state.a)/2)}，ε=${m.format(state.epsilon)}。请先算中点再按指定流程选择。`;}
 get('step').addEventListener('click',()=>{
  if(!state||state.done){feedback('step-feedback',{status:'incomplete',feedback:'请先开始当前区间；已结束时可重新开始。'});return;}
  const r=m.step(state,get('mid').value,get('sign').value,get('action').value);feedback('step-feedback',r);if(r.status!=='correct')return;state=r.state;rows.push(r.row);clearStep();renderCurrent();drawGraph();
  const row=document.createElement('tr');for(const v of [r.row.n,`[${m.format(r.row.a)}, ${m.format(r.row.b)}]`,m.format(r.row.c),m.format(r.row.fc),m.format(r.row.error),actionLabels[r.row.action]]){const td=document.createElement('td');td.textContent=v;row.append(td);}get('history').append(row);
 });
 function drawGraph(){
  const g=get('graph-layer');g.replaceChildren();if(!config)return;
  const x=v=>45+410*(v-config.a)/(config.b-config.a),y=v=>135-20*v;
  for(const value of [-5,0,5]){g.append(el('line',{x1:45,x2:455,y1:y(value),y2:y(value),stroke:value===0?'#fff':'#555'}));g.append(el('text',{x:37,y:y(value)+4,fill:'#fff','text-anchor':'end','font-size':12},String(value)));}
  if(config.a<=0&&config.b>=0)g.append(el('line',{x1:x(0),x2:x(0),y1:35,y2:235,stroke:'#777','stroke-dasharray':'4 4'}));
  const segments=[];let points=[];
  for(let i=0;i<=240;i++){const a=config.a+(config.b-config.a)*i/240,b=m.families[config.id].f(a);if(!Number.isFinite(b)||b < -5||b>5){if(points.length)segments.push(points);points=[];}else points.push(`${x(a)},${y(b)}`);}if(points.length)segments.push(points);
  for(const p of segments)g.append(el('polyline',{points:p.join(' '),fill:'none',stroke:'#38bdf8','stroke-width':2}));
  const a=state?state.a:config.a,b=state?state.b:config.b;g.append(el('line',{x1:x(a),x2:x(b),y1:245,y2:245,stroke:'#ffd200','stroke-width':5,'data-current-interval':''}));
  for(const [v,anchor]of [[config.a,'start'],[config.b,'end']])g.append(el('text',{x:x(v),y:268,fill:'#fff','font-size':12,'text-anchor':anchor},m.format(v)));
  if(config.kind==='endpoint')g.append(el('circle',{cx:x(config.root),cy:y(0),r:5,fill:'#70e7a4','data-endpoint-root':''}));
  for(const row of rows)if(Math.abs(row.fc)<=5)g.append(el('circle',{cx:x(row.c),cy:y(row.fc),r:4,fill:'#ffd200','data-checked-midpoint':''}));
  get('graph').setAttribute('aria-label',`${m.families[config.id].label}，横窗 [${m.format(config.a)},${m.format(config.b)}]，纵窗 [-5,5]，当前区间 [${m.format(a)},${m.format(b)}]，已核 ${rows.length} 步。`);
 }
 for(const n of ['mid','sign','action'])get(n).addEventListener('input',()=>{get('step-feedback').hidden=true;});
 get('reset').addEventListener('click',()=>{get('family').value='sqrt2';get('a').value='1';get('b').value='2';get('epsilon').value='.05';sourceChanged();order=[...initial];flowValid=false;get('bound').value='';get('side').value='';get('draft').value='';get('flow-feedback').hidden=true;get('flow-result').hidden=true;renderOrder();});
 renderOrder();
})();
