(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.EquationMassExamples=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const atomic={H:1,C:12,O:16,Mg:24,S:32,Ca:40,Fe:56,Cu:64,Zn:65};
  const definitions=[
    {equation:'2H₂ + O₂ → 2H₂O',condition:'纯氢气与足量氧气在点燃条件下完全反应，仅讨论生成水。',target:2,
      species:[['H₂',2,{H:2}],['O₂',1,{O:2}],['H₂O',2,{H:2,O:1}]]},
    {equation:'CaCO₃ → CaO + CO₂↑',condition:'纯碳酸钙强热，按完全分解计算。',target:1,
      species:[['CaCO₃',1,{Ca:1,C:1,O:3}],['CaO',1,{Ca:1,O:1}],['CO₂',1,{C:1,O:2}]]},
    {equation:'Fe + CuSO₄ → FeSO₄ + Cu',condition:'铁与足量硫酸铜溶液完全反应，按所示置换反应计算。',target:3,
      species:[['Fe',1,{Fe:1}],['CuSO₄',1,{Cu:1,S:1,O:4}],['FeSO₄',1,{Fe:1,S:1,O:4}],['Cu',1,{Cu:1}]]},
    {equation:'2Mg + O₂ → 2MgO',condition:'纯镁在足量氧气中充分燃烧，仅按生成氧化镁计算。',target:2,
      species:[['Mg',2,{Mg:1}],['O₂',1,{O:2}],['MgO',2,{Mg:1,O:1}]]},
    {equation:'Zn + H₂SO₄ → ZnSO₄ + H₂↑',condition:'纯锌与足量稀硫酸完全反应。',target:3,
      species:[['Zn',1,{Zn:1}],['H₂SO₄',1,{H:2,S:1,O:4}],['ZnSO₄',1,{Zn:1,S:1,O:4}],['H₂',1,{H:2}]]}
  ];
  const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
  const problems=definitions.map(p=>({...p,species:p.species.map(([formula,coefficient,atoms])=>{
    const relativeMass=Object.entries(atoms).reduce((sum,[element,count])=>sum+atomic[element]*count,0);
    return {formula,coefficient,atoms,relativeMass,weight:coefficient*relativeMass};
  })}));
  function formatMass(value){
    if(!Number.isFinite(value)||value<=0)return null;
    const display=value>=0.01&&value<1e6?value.toFixed(2):value.toExponential(2);
    return Number.isFinite(Number(display))&&Number(display)>0?display:value.toExponential(16);
  }
  function solve(index,known,unknown,raw){
    const p=problems[index];
    if(!Number.isInteger(index)||!p||!Number.isInteger(known)||!Number.isInteger(unknown)||!p.species[known]||!p.species[unknown])return freeze({status:'selection'});
    if(known===unknown)return freeze({status:'same'});
    if(typeof raw!=='string')return freeze({status:'format'});
    const text=raw.trim();if(!text)return freeze({status:'missing'});
    if(!/^\+?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text))return freeze({status:'format'});
    const mass=Number(text);
    if(!Number.isFinite(mass)||(mass===0&&/[1-9]/.test(text.split(/[eE]/)[0])))return freeze({status:'range'});
    if(mass<=0)return freeze({status:'positive'});
    const knownWeight=p.species[known].weight,unknownWeight=p.species[unknown].weight;
    const answer=mass*(unknownWeight/knownWeight);
    if(!Number.isFinite(answer)||answer<=0)return freeze({status:'range'});
    return freeze({status:'ok',mass,answer,knownWeight,unknownWeight,display:formatMass(answer),knownDisplay:formatMass(mass)});
  }
  return freeze({atomic,problems,solve,formatMass});
});
