(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.KVNernstPredictionModel=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const constants=Object.freeze({temperature:298.15,gas:8.314462618,faraday:96485.33212,
    electrons:2,zincReduction:-0.7628,copperReduction:0.3402});
  const cases=Object.freeze([
    Object.freeze({id:'standard',zinc:1,copper:1}),
    Object.freeze({id:'product-rich',zinc:0.10,copper:0.0010}),
    Object.freeze({id:'reactant-rich',zinc:0.0010,copper:0.10}),
    Object.freeze({id:'moderate-product',zinc:0.1,copper:0.01})
  ]);
  function calculate(zinc,copper){
    if(!Number.isFinite(zinc)||!Number.isFinite(copper)||zinc<=0||copper<=0)
      throw new RangeError('Concentrations must be positive finite numbers');
    const {temperature,gas,faraday,electrons,zincReduction,copperReduction}=constants;
    const quotient=zinc/copper;
    if(!Number.isFinite(quotient)||quotient<=0)throw new RangeError('Quotient outside numeric range');
    const standard=copperReduction-zincReduction;
    const voltage=standard-gas*temperature/(electrons*faraday)*Math.log(quotient);
    return Object.freeze({quotient,standard,voltage,freeEnergy:-electrons*faraday*voltage/1000,
      comparison:quotient===1?'equal':quotient>1?'lower':'higher',
      direction:voltage===0?'equilibrium':voltage>0?'forward':'reverse'});
  }
  return Object.freeze({constants,cases,calculate});
});
