(function(){
  'use strict';
  const m=globalThis.KVQuadraticRoots, section=document.getElementById('quadraticRoots');
  if(!m||!section) return;
  const el=id=>document.getElementById('qr'+id), ns='http://www.w3.org/2000/svg';
  function shape(tag,attrs,text){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    if(text!==undefined) n.textContent=text;
    el('Graph').append(n);
  }
  function draw(c){
    const graph=el('Graph');graph.replaceChildren();
    const X=x=>220+x*52,Y=y=>220-y*22;
    for(let x=-4;x<=4;x++){
      shape('line',{x1:X(x),x2:X(x),y1:20,y2:280,stroke:x===0?'#354b65':'#d5e1eb','stroke-width':x===0?2:1});
      if(x!==0) shape('text',{x:X(x)-5,y:238,fill:'#354b65','font-size':13},String(x));
    }
    for(let y=-2;y<=8;y+=2){
      shape('line',{x1:12,x2:428,y1:Y(y),y2:Y(y),stroke:y===0?'#354b65':'#d5e1eb','stroke-width':y===0?2:1});
      if(y>0) shape('text',{x:225,y:Y(y)-3,fill:'#354b65','font-size':12},String(y));
    }
    shape('text',{x:422,y:214,fill:'#354b65','font-size':13},'x');
    shape('text',{x:225,y:18,fill:'#354b65','font-size':13},'y');
    let points=[];
    for(let i=0;i<=400;i++){
      const x=-4+i/50,y=m.value(c,x);
      points.push([X(x),Math.max(-500,Math.min(800,Y(y)))].join(','));
    }
    shape('polyline',{points:points.join(' '),fill:'none',stroke:'#146b91','stroke-width':3});
    graph.setAttribute('aria-label',el('Equation').textContent+' 的图像，横轴为 x，纵轴为函数值');
  }
  const equations=['y = x² − 2，求正根。','y = x² − 2，求负根。','y = (x − 1)²。','y = x² + 1。'];
  function reset(){
    const c=m.cases[Number(el('Case').value)];
    el('Equation').textContent=equations[Number(el('Case').value)];
    el('Lower').value='';el('Upper').value='';el('Choice').value='';
    el('Lower').disabled=!!c.none;el('Upper').disabled=!!c.none||c.exact!==undefined;
    el('Feedback').textContent='观察图像，选择解的类型并填写所需数值。';el('Explanation').hidden=true;draw(c);
  }
  el('Case').addEventListener('change',reset);el('Reset').addEventListener('click',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const i=Number(el('Case').value),c=m.cases[i],l=el('Lower').value,u=el('Upper').value;
    const result=m.check(i,l,u,el('Choice').value);
    const messages={input:'请填写相邻的十分位端点。',choice:'请选择与图像相符的解的类型。',interval:'端点应相差 0.1，并位于所求根的同一侧。',signs:'区间两端的函数值应异号。',tangent:'图像与横轴相切，填写接触点的横坐标。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];el('Explanation').hidden=true;return;}
    el('Feedback').textContent='解的类型与数值均正确。';
    el('Explanation').textContent=c.none?'图像在横轴上方，没有实根。':c.exact!==undefined?'图像在 x = 1 处与横轴相切，方程有重根。':
      'f('+l+') = '+Number(m.value(c,Number(l)).toFixed(4))+'，f('+u+') = '+Number(m.value(c,Number(u)).toFixed(4))+'。两端异号，根在两者之间。';
    el('Explanation').hidden=false;
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
