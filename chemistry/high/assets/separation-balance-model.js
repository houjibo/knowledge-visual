(function(root){
  'use strict';
  const initial={sand:3,salt:4,water:20};
  function solve(goal,method=goal==='all'?'distill':'evaporate'){
    if(!['solids','all'].includes(goal)||!['evaporate','distill'].includes(method)||(goal==='all'&&method!=='distill'))throw new RangeError('Outside model goals');
    const residue={sand:initial.sand,salt:0,water:0};
    const filtrate={sand:0,salt:initial.salt,water:initial.water};
    const salt={sand:0,salt:initial.salt,water:0};
    const water={sand:0,salt:0,water:initial.water};
    return {initial:{...initial},residue,filtrate,salt,water,
      second:method,waterCollected:method==='distill'};
  }
  const api={solve};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SeparationBalanceModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
