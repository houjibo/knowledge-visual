(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVQuadraticRoots=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {label:'x² − 2 的正根',a:1,b:0,c:-2,side:1},
    {label:'x² − 2 的负根',a:1,b:0,c:-2,side:-1},
    {label:'(x − 1)² 的零点',a:1,b:-2,c:1,exact:1},
    {label:'x² + 1 的实根',a:1,b:0,c:1,none:true}
  ];
  const value=(c,x)=>c.a*x*x+c.b*x+c.c;
  function check(index,lower,upper,choice){
    const c=cases[index];if(!c) return 'input';
    if(c.none) return choice==='none'?'correct':'choice';
    if(c.exact!==undefined) return choice==='exact'&&String(lower).trim()!==''&&Number(lower)===c.exact?'correct':'tangent';
    const parse=s=>/^[+-]?\d+(?:\.\d)?$/.test(String(s).trim())?Number(s):NaN;
    const l=parse(lower),u=parse(upper);
    if(!Number.isFinite(l)||!Number.isFinite(u)) return 'input';
    if(choice!=='bracket') return 'choice';
    if(Math.abs((u-l)-0.1)>1e-9 || (c.side===1?l<=0:u>=0)) return 'interval';
    if(value(c,l)*value(c,u)>=0) return 'signs';
    return 'correct';
  }
  return {cases,value,check};
});
