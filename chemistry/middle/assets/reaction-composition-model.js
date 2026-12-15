(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVReactionComposition=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Counts are atoms in the supplied reactants, including coefficients.
  const cases={
    water:{equation:'2H₂ + O₂ → 2X',elements:['H','O'],reactantCounts:[4,2],coefficient:2,
      choices:['HO','H₂O','H₂O₂'],formula:'H₂O',context:'氢气和氧气反应生成一种物质。'},
    carbon:{equation:'C + O₂ → X',elements:['C','O'],reactantCounts:[1,2],coefficient:1,
      choices:['CO','CO₂','C₂O'],formula:'CO₂',context:'碳与氧气反应，题设只生成一种物质。'},
  };
  function counts(context){
    if(!context||!Number.isInteger(context.coefficient)||context.coefficient<=0||
      !Array.isArray(context.reactantCounts)||context.reactantCounts.length!==context.elements.length) return null;
    const result=context.reactantCounts.map(n=>n/context.coefficient);
    return result.every(n=>Number.isInteger(n)&&n>0)?result:null;
  }
  function checkCount(raw,expected){
    const value=String(raw).normalize('NFKC').trim();
    if(!value) return 'empty';
    if(!/^\d{1,2}$/.test(value)) return 'format';
    return Number(value)===expected?'correct':'incorrect';
  }
  function check(context,entries,formula,reason){
    const expected=counts(context);
    if(!expected) return 'invalid';
    for(let i=0;i<expected.length;i++){
      const status=checkCount(entries[i]??'',expected[i]);
      if(status!=='correct') return 'count-'+i+'-'+status;
    }
    if(formula!==context.formula) return 'formula';
    if(reason!=='atoms') return 'reason';
    return 'correct';
  }
  return {cases,counts,checkCount,check};
});
