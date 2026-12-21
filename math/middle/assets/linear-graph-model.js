(function(root,factory){
  const model=factory();
  if(typeof module==='object' && module.exports) module.exports=model;
  if(root) root.KVLinearGraph=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {rule:'y = 2x + 1',k:2,b:1},
    {rule:'y = −x + 2',k:-1,b:2},
    {rule:'y = 2x',k:2,b:0},
    {rule:'y = −2x',k:-2,b:0}
  ];
  function check(index,points,trend,proportional){
    const c=cases[index];
    if(!c || !Array.isArray(points) || points.length!==2 ||
      points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||
        p[0]<-3||p[0]>3||p[1]<-4||p[1]>4)) return 'input';
    if(points[0][0]===points[1][0]) return 'distinct';
    if(points.some(([x,y])=>y!==c.k*x+c.b)) return 'points';
    if(trend!==(c.k>0?'increase':'decrease')) return 'trend';
    if(proportional!==(c.b===0?'yes':'no')) return 'proportional';
    return 'correct';
  }
  return {cases,check};
});
