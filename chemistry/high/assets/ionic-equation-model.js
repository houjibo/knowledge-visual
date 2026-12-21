(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVIonicEquation=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cases=[
    {name:'硝酸银与氯化钠溶液',full:'Ag⁺ + NO₃⁻ + Na⁺ + Cl⁻ → AgCl↓ + Na⁺ + NO₃⁻',net:'Ag⁺ + Cl⁻ → AgCl↓',spectators:'Na⁺、NO₃⁻'},
    {name:'盐酸与氢氧化钠溶液',full:'H⁺ + Cl⁻ + Na⁺ + OH⁻ → Na⁺ + Cl⁻ + H₂O',net:'H⁺ + OH⁻ → H₂O',spectators:'Na⁺、Cl⁻'},
    {name:'氯化钙与碳酸钠溶液',full:'Ca²⁺ + 2Cl⁻ + 2Na⁺ + CO₃²⁻ → CaCO₃↓ + 2Na⁺ + 2Cl⁻',net:'Ca²⁺ + CO₃²⁻ → CaCO₃↓',spectators:'Na⁺、Cl⁻'}
  ];
  function check(index,net,spectators,reason){
    if(!cases[index] || !['0','1','2'].includes(net) || !['0','1','2'].includes(spectators)) return 'input';
    if(net!==String(index)) return 'net';
    if(spectators!==String(index)) return 'spectators';
    if(reason!=='unchanged') return 'reason';
    return 'correct';
  }
  return {cases,check};
});
