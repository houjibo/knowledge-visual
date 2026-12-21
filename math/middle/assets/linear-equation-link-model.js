(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVLinearEquationLink=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {equation:'x + y = 3',a:1,b:1,c:3,rule:'y = −x + 3',options:[[0,3],[1,3],[3,0],[0,0]]},
    {equation:'2x − y = 4',a:2,b:-1,c:4,rule:'y = 2x − 4',options:[[2,0],[0,4],[1,-2],[2,2]]},
    {equation:'3x + 2y = 6',a:3,b:2,c:6,rule:'y = −1.5x + 3',options:[[0,3],[2,0],[0,6],[1,1]]}
  ];
  function isSolution(c,p){
    return Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&c.a*p[0]+c.b*p[1]===c.c;
  }
  function check(index,rule,yes,no,vertical){
    const c=cases[index];
    if(!c || ![yes,no].every(i=>Number.isInteger(i)&&i>=0&&i<c.options.length)) return 'input';
    if(rule!==String(index)) return 'rule';
    if(!isSolution(c,c.options[yes]) || isSolution(c,c.options[no])) return 'points';
    if(vertical!=='many') return 'vertical';
    return 'correct';
  }
  return {cases,isSolution,check};
});
