(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVQuadraticRange=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const scenes={
    garden:{name:'花坛面积',a:-1,h:6,k:36,intervals:[[2,4],[3,9],[7,10]]},
    cost:{name:'模拟运行成本',a:1,h:4,k:20,intervals:[[1,3],[2,6],[4,7]]}
  };
  function value(a,h,k,x){return a*(x-h)**2+k;}
  function extrema(a,h,k,lo,hi){
    if(![a,h,k,lo,hi].every(Number.isSafeInteger)||a===0||lo>hi||
      [a,h,k,lo,hi].some(x=>Math.abs(x)>1000)) return null;
    const xs=[...new Set([lo,hi,...(h>=lo&&h<=hi?[h]:[])])].sort((x,y)=>x-y);
    const points=xs.map(x=>({x,y:value(a,h,k,x)}));
    const min=Math.min(...points.map(p=>p.y)),max=Math.max(...points.map(p=>p.y));
    return {min,max,minAt:points.filter(p=>p.y===min).map(p=>p.x),
      maxAt:points.filter(p=>p.y===max).map(p=>p.x),points,
      relation:h<lo||h>hi?'outside':h===lo||h===hi?'endpoint':'inside'};
  }
  function analyze(scene,index){
    const s=Object.hasOwn(scenes,scene)?scenes[scene]:null;
    if(!s||!Number.isInteger(index)||index<0||index>=s.intervals.length) return null;
    const [lo,hi]=s.intervals[index];
    return {scene,lo,hi,...extrema(s.a,s.h,s.k,lo,hi)};
  }
  function matches(raw,expected){
    if(typeof raw!=='string'||!Array.isArray(expected)) return false;
    const parts=raw.trim().split(/[,，、]/).map(x=>x.trim());
    if(!parts.every(x=>/^-?\d{1,6}$/.test(x))) return false;
    const numbers=parts.map(Number).sort((a,b)=>a-b);
    return numbers.length===expected.length&&numbers.every((x,i)=>x===expected[i]);
  }
  return {scenes,value,extrema,analyze,matches};
});
