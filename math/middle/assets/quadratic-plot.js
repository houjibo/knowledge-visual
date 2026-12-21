(function(){
  'use strict';
  const m=globalThis.KVQuadraticPlot;
  if(!m||!document.getElementById('quadraticPlot')) return;
  const el=id=>document.getElementById('qp'+id),ns='http://www.w3.org/2000/svg';
  function shape(tag,attrs,text){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    if(text!==undefined)n.textContent=text;el('Graph').append(n);
  }
  const fields=()=>m.xs.map((_,i)=>el('Y'+i));
  function draw(done=false){
    const c=m.cases[Number(el('Case').value)],g=el('Graph');g.replaceChildren();
    const values=m.xs.map(x=>m.value(c,x)),min=Math.min(0,...values),max=Math.max(0,...values);
    const step=max-min>20?5:max-min>8?2:1;
    const lo=Math.floor((min-1)/step)*step,hi=Math.ceil((max+1)/step)*step;
    const X=x=>42+(x+2.5)*72,Y=y=>15+(hi-y)/(hi-lo)*220;
    for(let x=-2;x<=2;x++){
      shape('line',{x1:X(x),x2:X(x),y1:15,y2:235,stroke:x===0?'#354b65':'#d5e1eb','stroke-width':x===0?2:1});
      shape('text',{x:X(x)-5,y:251,fill:'#354b65','font-size':13},String(x));
    }
    for(let y=lo;y<=hi;y+=step){
      shape('line',{x1:20,x2:420,y1:Y(y),y2:Y(y),stroke:y===0?'#354b65':'#d5e1eb','stroke-width':y===0?2:1});
      shape('text',{x:3,y:Y(y)+4,fill:'#354b65','font-size':11},String(y));
    }
    if(done){
      const points=[];
      for(let j=0;j<=200;j++){
        const x=-2.5+j/40,y=m.value(c,x);points.push([X(x),Y(y)].join(','));
      }
      shape('polyline',{points:points.join(' '),fill:'none',stroke:'#146b91','stroke-width':3});
      shape('line',{x1:X(m.axis(c)),x2:X(m.axis(c)),y1:15,y2:235,stroke:'#9b4d18','stroke-width':2,'stroke-dasharray':'5 4'});
    }
    fields().forEach((f,i)=>{
      const y=m.number(f.value);
      if(Number.isFinite(y)&&y>=lo&&y<=hi)
        shape('circle',{cx:X(m.xs[i]),cy:Y(y),r:4,fill:'#9b4d18'});
    });
    g.setAttribute('aria-label','当前输入的坐标点'+(done?'、抛物线与对称轴':''));
  }
  function reset(){
    fields().forEach(f=>f.value='');el('Axis').value='';el('Opening').value='';
    el('Explanation').hidden=true;el('Feedback').textContent='计算五个函数值，观察点的位置，再判断开口和对称轴。';draw();
  }
  el('Case').addEventListener('change',reset);el('Reset').addEventListener('click',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;el('Feedback').textContent='核对当前描点与性质。';draw();});
  el('Check').addEventListener('click',()=>{
    const i=Number(el('Case').value),c=m.cases[i],result=m.check(i,fields().map(f=>f.value),el('Axis').value,el('Opening').value);
    const messages={input:'请填写五个函数值、对称轴和开口方向。',points:'将每个 x 代入表达式计算 y。',axis:'核对对称点的横坐标，或计算 −b/(2a)。',opening:'二次项系数的正负决定开口方向。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];el('Explanation').hidden=true;draw();return;}
    el('Feedback').textContent='描点、对称轴与开口均正确。';
    el('Explanation').textContent='二次项系数为 '+c.a+'，对称轴为 x = '+m.axis(c)+'。图中虚线是对称轴。';
    el('Explanation').hidden=false;draw(true);
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
