(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVPotentialDiagram=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // U=27(q²-q³) J, q=x/(1 m). Force is -dU/dx in N.
  const barrier=4,energies=[0,1,2,3,4,6,8];
  function potential(x){return 27*x*x*(1-x);}
  function force(x){return 27*(3*x*x-2*x);}
  function root(e,left,right){
    for(let i=0;i<80;i++){
      const mid=(left+right)/2;
      if((potential(left)-e)*(potential(mid)-e)<=0)right=mid;else left=mid;
    }
    return (left+right)/2;
  }
  function analyze(e){
    if(!energies.includes(e))return {ok:false};
    if(e===0)return {ok:true,roots:[0,1],regime:'minimum'};
    if(e===barrier)return {ok:true,roots:[-1/3,2/3],regime:'separatrix'};
    const left=root(e,-1,0);
    if(e<barrier)return {ok:true,roots:[left,root(e,0,2/3),root(e,2/3,2)],regime:'below'};
    return {ok:true,roots:[left],regime:'above'};
  }
  function sample(x,e){
    if(!Number.isFinite(x)||x<-.5||x>1.2||!analyze(e).ok)return {ok:false};
    const u=potential(x),f=force(x),delta=e-u;
    return {ok:true,u,f,kinetic:Math.abs(delta)<1e-10?0:delta,allowed:delta>=-1e-10,
      direction:Math.abs(f)<1e-10?'zero':f>0?'positive':'negative'};
  }
  return {barrier,energies,potential,force,analyze,sample};
});
