(() => {
  'use strict';
  const model=window.KVPotentialDiagram,byId=id=>document.getElementById(id);
  const graph=byId('potential-graph'),check=byId('potential-check'),feedback=byId('potential-feedback');
  if(!model){feedback.textContent='势能模型暂不可用。';return;}
  const position=byId('potential-position'),energy=byId('potential-energy');
  const force=byId('potential-force'),allowed=byId('potential-allowed');
  let compact=false;
  const X=x=>48+(x+.5)/1.7*(compact?282:520),Y=y=>24+(12-y)/21*230;
  const ns='http://www.w3.org/2000/svg';
  function svg(tag,attrs,text){
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
    if(text!==undefined)node.textContent=text;
    graph.append(node);return node;
  }
  function line(x1,y1,x2,y2,color,width=1,dash=''){
    svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash});
  }
  function label(x,y,text,anchor='middle',color='#334155'){
    svg('text',{x,y,fill:color,'font-size':14,'text-anchor':anchor},text);
  }
  const fmt=n=>(Math.abs(n)<1e-9?0:n).toFixed(2);
  function draw(){
    compact=graph.getBoundingClientRect().width<500;
    graph.setAttribute('viewBox',compact?'0 0 360 310':'0 0 600 310');
    const x=Number(position.value),e=Number(energy.value),s=model.sample(x,e),a=model.analyze(e);
    graph.replaceChildren();
    for(const y of [-9,-6,-3,0,3,6,9,12]){
      line(X(-.5),Y(y),X(1.2),Y(y),y===0?'#64748b':'#dbe4ec',y===0?1.5:1);
      label(40,Y(y)+5,String(y),'end');
    }
    for(const t of [-.5,0,.5,1,1.2]){line(X(t),Y(12),X(t),Y(-9),'#dbe4ec');label(X(t),273,String(t));}
    label(8,16,'U / J','start');label(compact?354:590,305,'x / m','end');
    line(X(-.5),Y(e),X(1.2),Y(e),'#d97706',2,'7 4');
    const points=Array.from({length:171},(_,i)=>{
      const t=-.5+i/100;return (i?'L':'M')+X(t)+' '+Y(model.potential(t));
    }).join(' ');
    svg('path',{d:points,fill:'none',stroke:'#1d4ed8','stroke-width':3});
    const cuts=[-.5,...a.roots.filter(t=>t>-.5&&t<1.2),1.2].sort((u,v)=>u-v);
    for(let i=1;i<cuts.length;i++)if(model.sample((cuts[i]+cuts[i-1])/2,e).allowed)
      svg('rect',{x:X(cuts[i-1]),y:280,width:X(cuts[i])-X(cuts[i-1]),height:8,fill:'#15803d',rx:2});
    for(const t of a.roots.filter(t=>t>=-.5&&t<=1.2))
      svg('circle',{cx:X(t),cy:284,r:3,fill:'#15803d'});
    line(X(x),Y(12),X(x),Y(-9),'#64748b',1,'4 3');
    svg('circle',{cx:X(x),cy:Y(s.u),r:6,fill:'#1d4ed8',stroke:'#fff','stroke-width':2});
  }
  function invalidate(){
    byId('potential-result').hidden=true;force.value='';allowed.value='';
    feedback.textContent='先预测当前位置的力方向与可达性。';check.disabled=false;draw();
  }
  for(const el of [position,energy])el.addEventListener('change',invalidate);
  for(const el of [force,allowed])el.addEventListener('change',()=>{
    byId('potential-result').hidden=true;feedback.textContent='核对当前预测。';
  });
  check.addEventListener('click',()=>{
    const x=Number(position.value),e=Number(energy.value),s=model.sample(x,e),a=model.analyze(e);
    if(!force.value||!allowed.value){feedback.textContent='请先完成两项预测。';return;}
    if(force.value!==s.direction||allowed.value!==(s.allowed?'yes':'no')){
      feedback.textContent='预测需要订正。观察曲线斜率及机械能与势能的关系。';return;
    }
    feedback.textContent='预测正确。';
    byId('potential-values').textContent='U = '+fmt(s.u)+' J，F = '+fmt(s.f)+' N，E − U = '+fmt(s.kinetic)+' J。'+(s.allowed?'此位置允许。':'此位置禁止。');
    byId('potential-roots').textContent='E = U 的位置约为（m）：'+a.roots.map(t=>fmt(t)).join('、')+'。';
    byId('potential-regime').textContent=({minimum:'E = 0 时 x = 0 为稳定平衡，x = 1 m 为另一边界。',
      below:'低于势垒时，势阱附近的运动可被限制在两个转折点之间。右侧另有允许区域。',
      separatrix:'E 等于势垒时，x = 2/3 m 为不稳定平衡。经过该点的运动须单独分析。',
      above:'高于势垒时，势阱与右侧允许区域连通。'})[a.regime];
    byId('potential-result').hidden=false;
  });
  window.addEventListener('resize',draw);
  invalidate();
})();
