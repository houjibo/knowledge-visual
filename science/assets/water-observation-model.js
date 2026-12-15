(function(root,factory){
  const model=factory();
  if(typeof module==='object' && module.exports) module.exports=model;
  else root.WaterObservationModel=model;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const expected=Object.freeze({
    'a-color':'colorless','a-state':'liquid','a-odor':'none',
    'b-color':'brown','b-state':'liquid','b-odor':'unrecorded'
  });
  const comparison='same-state-different-color';
  function check(record){
    if(!record || Object.keys(expected).some(key=>!record[key])) return {complete:false,wrong:[]};
    return {complete:true,wrong:Object.keys(expected).filter(key=>record[key]!==expected[key])};
  }
  return {expected,comparison,check};
});
