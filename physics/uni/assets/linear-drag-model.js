(function(root){
  'use strict';
  function solve(m,tauUnits){
    if(![0.2,0.4].includes(m)||![1,2,4].includes(tauUnits)) throw new RangeError('Outside model cases');
    const C=0.5,g=10,u=4,tau=m/C,t=tauUnits*tau,e=Math.exp(-tauUnits);
    const vx=u*e,vy=g*tau*(1-e);
    return {m,C,g,u,tau,t,vx,vy,ax:-C*vx/m,ay:g-C*vy/m,terminalX:0,terminalY:g*tau};
  }
  const api={solve};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.LinearDragModel=api;
})(typeof globalThis!=='undefined'?globalThis:this);
