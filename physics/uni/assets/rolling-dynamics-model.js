(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVRollingDynamics=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const shapes={cylinder:{name:'均匀实心圆柱',k:.5},hoop:{name:'薄圆环',k:1}};
  const angles=[15,30,45],coefficients=[.1,.25,.5];
  function analyze(shape,degrees,mu){
    if(!Object.hasOwn(shapes,shape)||!angles.includes(degrees)||!coefficients.includes(mu)) return null;
    const k=shapes[shape].k,g=9.8,mass=3,rad=degrees*Math.PI/180;
    const downhill=mass*g*Math.sin(rad),normal=mass*g*Math.cos(rad);
    const required=k/(1+k)*downhill,limit=mu*normal;
    const canRoll=required<=limit+1e-12;
    return {shape,degrees,mu,k,downhill,normal,required,limit,canRoll,
      acceleration:canRoll?g*Math.sin(rad)/(1+k):null,
      angularAcceleration:canRoll?g*Math.sin(rad)/(1+k)/.2:null};
  }
  function check(result,direction,condition){
    if(!result) return null;
    return {direction:direction==='up',condition:condition===(result.canRoll?'yes':'no')};
  }
  return {shapes,angles,coefficients,analyze,check};
});
