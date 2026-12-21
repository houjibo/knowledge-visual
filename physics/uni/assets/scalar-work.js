(function(){
  'use strict';
  const model=globalThis.KVScalarWork;
  if(!model || !document.getElementById('scalarWork')) return;
  const el=id=>document.getElementById('sw'+id), ns='http://www.w3.org/2000/svg';
  function shape(tag,attrs,text){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    if(text!==undefined) n.textContent=text;
    el('Graph').append(n);
  }
  function draw(d){
    const svg=el('Graph');svg.replaceChildren();
    const X=x=>170+x*24,Y=y=>150-y*24;
    for(let i=-5;i<=5;i++){
      shape('line',{x1:X(i),y1:Y(-5),x2:X(i),y2:Y(5),stroke:i===0?'#42566f':'#d5e1eb','stroke-width':i===0?2:1});
      shape('line',{x1:X(-5),y1:Y(i),x2:X(5),y2:Y(i),stroke:i===0?'#42566f':'#d5e1eb','stroke-width':i===0?2:1});
    }
    function arrow(v,color,label){
      const x=X(v[0]),y=Y(v[1]),a=Math.atan2(y-Y(0),x-X(0));
      shape('line',{x1:X(0),y1:Y(0),x2:x,y2:y,stroke:color,'stroke-width':3});
      shape('polygon',{points:[[x,y],[x-10*Math.cos(a-.4),y-10*Math.sin(a-.4)],[x-10*Math.cos(a+.4),y-10*Math.sin(a+.4)]].map(p=>p.join(',')).join(' '),fill:color});
      shape('text',{x:x+(v[0]<0?-12:6),y:y-5,fill:color,'font-size':16},label);
    }
    arrow(model.force,'#176c89','F');arrow(d,'#a34d13','d');
    svg.setAttribute('aria-label','力 F 的分量为 3、4，位移 d 的分量为 '+d.join('、')+'，箭头表示方向');
  }
  function reset(){
    const d=model.displacements[Number(el('Case').value)];
    el('Vector').textContent='恒力 F = (3, 4) N，位移 d = ('+d.join(', ')+') m。';
    for(const id of ['X','Y','Work','Sign','Scaled']) el(id).value='';
    el('Explanation').hidden=true;el('Feedback').textContent='分别计算两个分量的乘积，再求功。';
    draw(d);
  }
  el('Case').addEventListener('change',reset);el('Reset').addEventListener('click',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const i=Number(el('Case').value),r=model.calculate(i);
    const result=model.check(i,[el('X').value,el('Y').value,el('Work').value],el('Sign').value,el('Scaled').value);
    const messages={input:'请完整填写分量、功、符号和倍增后的功。',components:'分别用同方向的力与位移分量相乘，保留符号。',work:'将两个分量乘积相加。',sign:'根据总功的正负判断。',scale:'位移不变时，将力加倍，功也加倍。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];return;}
    el('Feedback').textContent='分量、总功和倍增关系均正确。';
    el('Explanation').textContent='F · d = '+r.components.join(' + ')+' = '+r.work+' J。恒力加倍时，(2F) · d = '+(2*r.work)+' J。';
    el('Explanation').hidden=false;
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
