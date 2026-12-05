(function(){
  const model=window.KVPeriodicWheelModel,get=name=>document.getElementById(`wheel-${name}`),NS='http://www.w3.org/2000/svg';
  const names=['family','A','D','k','q','prediction','assumption'];
  function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;return e;}
  function clear(){get('result').hidden=true;get('feedback').hidden=true;}
  function reset(){
    clear();for(const name of names)get(name).value=name==='family'?'sin':'';
    const s=model.scenario(get('scenario').value);
    get('context').textContent=`半径 ${s.radius} m，轮心高 ${s.center} m，一圈 ${s.period} s。${s.start}。时间从该起点计起，t≥0；本次参数只用于题设的匀速时段。`;
    get('probe-label').textContent=`预测 t=${s.probe} s 的高度（m）`;
    get('samples').replaceChildren();
    for(const p of model.samples(get('scenario').value)){
      const row=document.createElement('tr');for(const value of [p.time,model.format(p.height)]){const td=document.createElement('td');td.textContent=value;td.style.textAlign='center';td.style.padding='6px';row.appendChild(td);}get('samples').appendChild(row);
    }
    get('time').max=2*s.period;get('time').value=s.probe;
  }
  function draw(){
    const id=get('scenario').value,s=model.scenario(id),time=Number(get('time').value),p=model.physical(id,time);
    get('readout').textContent=`t=${model.format(time)} s，高度 h=${model.format(p.height)} m；轮缘点相对圆心的水平位置为 ${model.format(p.x)} m。`;
    const position=get('position-layer');position.replaceChildren();
    const cy=300-8*s.center,py=300-8*p.height,px=150+8*p.x;
    position.appendChild(el('line',{x1:20,y1:300,x2:360,y2:300,stroke:'#333'}));
    position.appendChild(el('text',{x:25,y:325,fill:'#333'},'地面 h=0 m'));
    position.appendChild(el('circle',{cx:150,cy,r:8*s.radius,fill:'none',stroke:'#777'}));
    position.appendChild(el('circle',{cx:150,cy,r:3,fill:'#333'}));
    position.appendChild(el('line',{x1:150,y1:cy,x2:px,y2:py,stroke:'#777'}));
    position.appendChild(el('line',{x1:px,y1:py,x2:px,y2:300,stroke:'#1565c0','stroke-dasharray':'5 4'}));
    position.appendChild(el('circle',{cx:px,cy:py,r:6,fill:'#c44c00','data-seat':''}));
    position.appendChild(el('text',{x:20,y:30,fill:'#333'},`当前高度约 ${model.format(p.height)} m`));
    get('position').setAttribute('aria-label',`t=${model.format(time)} 秒，轮缘点高度 ${model.format(p.height)} 米，地面高度为零。`);
    const graph=get('graph-layer');graph.replaceChildren();
    const x=t=>45+410*t/(2*s.period),y=h=>235-200*h/(s.center+s.radius+2);
    for(const t of [0,s.period/2,s.period,1.5*s.period,2*s.period]){
      graph.appendChild(el('line',{x1:x(t),x2:x(t),y1:35,y2:235,stroke:'#ddd'}));
      graph.appendChild(el('text',{x:x(t),y:255,'text-anchor':'middle','font-size':12,fill:'#333'},model.format(t)));
    }
    for(const h of [0,s.center-s.radius,s.center,s.center+s.radius]){
      graph.appendChild(el('line',{x1:45,x2:455,y1:y(h),y2:y(h),stroke:'#ddd'}));
      graph.appendChild(el('text',{x:38,y:y(h)+4,'text-anchor':'end','font-size':12,fill:'#333'},model.format(h)));
    }
    const points=Array.from({length:241},(_,i)=>{const t=i*2*s.period/240;return `${x(t)},${y(model.physical(id,t).height)}`;});
    graph.appendChild(el('polyline',{points:points.join(' '),fill:'none',stroke:'#1565c0','stroke-width':2}));
    graph.appendChild(el('circle',{cx:x(time),cy:y(p.height),r:5,fill:'#c44c00','data-current':''}));
    graph.appendChild(el('text',{x:435,y:280,fill:'#333','font-size':14},'t（s）'));
    graph.appendChild(el('text',{x:12,y:22,fill:'#333','font-size':14},'h（m）'));
    get('graph').setAttribute('aria-label',`高度时间参考曲线，时间 0 至 ${2*s.period} 秒，当前 t=${model.format(time)} 秒、高度 ${model.format(p.height)} 米。`);
  }
  get('scenario').addEventListener('change',reset);get('reset').addEventListener('click',reset);
  for(const name of names)get(name).addEventListener('input',clear);
  get('form').addEventListener('submit',event=>{
    event.preventDefault();const answer=Object.fromEntries(names.map(n=>[n,get(n).value])),r=model.check(get('scenario').value,answer);
    get('feedback').hidden=false;get('feedback').className=`info-box ${r.status}`;get('feedback').textContent=r.feedback;get('result').hidden=r.status!=='correct';
    if(r.status==='correct'){
      const f=r.formula;get('formula').textContent=`你建立的模型：h(t)=${model.format(f.D)} + (${model.format(f.A)}) ${f.family}[(${model.format(f.k)})πt + (${model.format(f.q)})π]，h 用 m，t 用 s。`;draw();
    }
  });
  get('time').addEventListener('input',draw);reset();
})();
