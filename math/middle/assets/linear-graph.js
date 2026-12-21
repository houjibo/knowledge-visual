(function(){
  'use strict';
  const root=document.getElementById('linearGraph');
  if(!root || !globalThis.KVLinearGraph) return;
  const model=globalThis.KVLinearGraph, el=id=>document.getElementById('lg'+id);
  const ns='http://www.w3.org/2000/svg';
  function shape(tag,attrs,text){
    const n=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs)) n.setAttribute(key,value);
    if(text!==undefined) n.textContent=text;
    el('Graph').append(n);
  }
  const X=x=>42+(x+3)*48, Y=y=>190-(y+4)*20;
  function points(){
    return [1,2].map(i=>['X','Y'].map(axis=>el(axis+i).value===''?NaN:Number(el(axis+i).value)));
  }
  function draw(complete){
    const svg=el('Graph'); svg.replaceChildren();
    for(let x=-3;x<=3;x++){
      shape('line',{x1:X(x),y1:Y(-4),x2:X(x),y2:Y(4),stroke:x===0?'#42566f':'#d5e1eb','stroke-width':x===0?2:1});
      shape('text',{x:X(x),y:210,'text-anchor':'middle','font-size':13,fill:'#24364b'},x);
    }
    for(let y=-4;y<=4;y++){
      shape('line',{x1:X(-3),y1:Y(y),x2:X(3),y2:Y(y),stroke:y===0?'#42566f':'#d5e1eb','stroke-width':y===0?2:1});
      shape('text',{x:30,y:Y(y)+4,'text-anchor':'end','font-size':13,fill:'#24364b'},y);
    }
    shape('text',{x:347,y:210,'font-size':14,fill:'#24364b'},'x');
    shape('text',{x:30,y:22,'font-size':14,fill:'#24364b'},'y');
    if(complete){
      const {k,b}=model.cases[Number(el('Case').value)];
      const ends=[-3,3,(-4-b)/k,(4-b)/k].map(x=>[x,k*x+b])
        .filter(([x,y])=>x>=-3&&x<=3&&y>=-4&&y<=4).sort((a,b)=>a[0]-b[0]);
      const a=ends[0], z=ends[ends.length-1];
      shape('line',{x1:X(a[0]),y1:Y(a[1]),x2:X(z[0]),y2:Y(z[1]),stroke:'#16758a','stroke-width':3});
    }
    for(const [x,y] of points()) if(Number.isFinite(x)&&Number.isFinite(y))
      shape('circle',{cx:X(x),cy:Y(y),r:5,fill:'#b45309'});
    svg.setAttribute('aria-label',complete?'已核对的一次函数直线及所选点':'坐标网格及所选点');
  }
  function reset(){
    for(const id of ['X1','Y1','X2','Y2','Trend','Proportional']) el(id).value='';
    el('Rule').textContent=model.cases[Number(el('Case').value)].rule;
    el('Feedback').textContent='选取两个不同横坐标的点，再判断直线的性质。';
    el('Explanation').hidden=true; draw(false);
  }
  el('Case').addEventListener('change',reset);
  el('Fields').addEventListener('change',()=>{el('Explanation').hidden=true;draw(false);});
  el('Reset').addEventListener('click',reset);
  el('Check').addEventListener('click',()=>{
    const index=Number(el('Case').value), c=model.cases[index];
    const result=model.check(index,points(),el('Trend').value,el('Proportional').value);
    const messages={input:'请完整选择两个点的坐标。',distinct:'两个点的横坐标应不同。',points:'将横坐标代入关系式，核对纵坐标。',trend:'观察 k 的正负，核对从左到右的变化方向。',proportional:'检查截距 b 是否为零，直线是否经过原点。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];return;}
    draw(true);
    el('Feedback').textContent='两点和性质均正确。';
    el('Explanation').textContent='k = '+c.k+'，b = '+c.b+'。直线从左到右'+(c.k>0?'上升':'下降')+'，'+(c.b===0?'经过原点，是正比例函数。':'不经过原点，不是正比例函数。');
    el('Explanation').hidden=false;
  });
  reset(); el('Case').disabled=false;el('Fields').disabled=false;
})();
