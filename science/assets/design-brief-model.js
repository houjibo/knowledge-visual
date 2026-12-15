(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVDesignBrief=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const sheets=[[12,8],[14,10]], cuts=[1,2,3];
  function evaluate(length,width,wall,budget){
    if(!Number.isInteger(length)||length<3||length>12||!Number.isInteger(width)||width<2||width>8||
      !cuts.includes(wall)||![96,140].includes(budget)) return null;
    const candidates=[];
    for(const [l,w] of sheets) for(const cut of cuts){
      const floorLength=l-2*cut, floorWidth=w-2*cut;
      if(floorLength<=0||floorWidth<=0||cut<wall||l*w>budget) continue;
      if((floorLength>=length&&floorWidth>=width)||(floorLength>=width&&floorWidth>=length)){
        candidates.push({length:l,width:w,cut,floorLength,floorWidth});
      }
    }
    return candidates;
  }
  return {evaluate};
});
