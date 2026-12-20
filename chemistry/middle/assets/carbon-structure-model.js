(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVCarbonStructures=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const materials={
    graphite:{name:'石墨',neighbors:3,structure:'layers',hardness:'soft',conductivity:'conducts',use:'electrode'},
    diamond:{name:'金刚石',neighbors:4,structure:'network',hardness:'hard',conductivity:'insulates',use:'abrasive'}
  };
  function check(answers){
    const expected={composition:'insufficient',method:'diffraction',graphite:'layers',diamond:'network',
      hardness:'diamond',conductivity:'graphite',use:'electrode'};
    if(!answers||typeof answers!=='object')return {ok:false};
    const items=Object.keys(expected).map(key=>({key,correct:answers[key]===expected[key]}));
    return {ok:items.every(i=>i.correct),items};
  }
  return {materials,check};
});
