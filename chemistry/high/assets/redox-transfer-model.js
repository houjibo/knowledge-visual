(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVRedoxTransfer=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {equation:'Zn + Cu²⁺ → Zn²⁺ + Cu',species:['Zn','Cu²⁺'],states:[[0,2,1],[2,0,1]],oxidant:'b'},
    {equation:'4Fe + 3O₂ → 2Fe₂O₃',species:['Fe','O₂'],states:[[0,3,4],[0,-2,6]],oxidant:'b'},
    {equation:'2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂',species:['Fe³⁺','I⁻'],states:[[3,2,2],[-1,0,2]],oxidant:'a'}
  ];
  function calculate(i){
    const c=cases[i];if(!c) return null;
    const changes=c.states.map(([before,after,count])=>(after-before)*count);
    return {changes,lost:changes.filter(x=>x>0).reduce((a,b)=>a+b,0),
      gained:-changes.filter(x=>x<0).reduce((a,b)=>a+b,0)};
  }
  function check(i,oxidant,reductant,electrons){
    const c=cases[i],r=calculate(i);
    if(!c||!r||!oxidant||!reductant||String(electrons).trim()==='') return 'input';
    if(oxidant!==c.oxidant) return 'oxidant';
    if(reductant!==(c.oxidant==='a'?'b':'a')) return 'reductant';
    if(!/^\d{1,3}$/.test(String(electrons).trim())||Number(electrons)!==r.lost||r.lost!==r.gained) return 'electrons';
    return 'correct';
  }
  return {cases,calculate,check};
});
