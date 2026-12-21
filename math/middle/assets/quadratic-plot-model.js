(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVQuadraticPlot=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {label:'y = x²',a:1,b:0,c:0},
    {label:'y = −2x² + 4x + 1',a:-2,b:4,c:1},
    {label:'y = 2x² + 4x + 1',a:2,b:4,c:1}
  ];
  const xs=[-2,-1,0,1,2];
  const value=(c,x)=>c.a*x*x+c.b*x+c.c;
  const axis=c=>c.b===0?0:-c.b/(2*c.a);
  function number(s){return /^[+-]?\d{1,4}$/.test(String(s).trim())?Number(s):NaN;}
  function check(i,ys,h,opening){
    const c=cases[i];if(!c||ys.length!==xs.length||ys.some(y=>!Number.isFinite(number(y)))||!Number.isFinite(number(h))||!opening) return 'input';
    if(ys.some((y,j)=>number(y)!==value(c,xs[j]))) return 'points';
    if(number(h)!==axis(c)) return 'axis';
    if(opening!==(c.a>0?'up':'down')) return 'opening';
    return 'correct';
  }
  return {cases,xs,value,axis,number,check};
});
