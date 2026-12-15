(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVRollingEnergy=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const shapes={cylinder:{name:'均匀实心圆柱',k:.5},hoop:{name:'薄圆环',k:1}};
  const radii=[.5,1],angularSpeeds=[0,2,4,6],speeds=[0,1,2,3,4,6];
  function analyze(shape,radius,omega,mode,speed){
    if(!Object.hasOwn(shapes,shape)||!radii.includes(radius)||!angularSpeeds.includes(omega)||
       !['rolling','independent'].includes(mode)||(mode==='independent'&&!speeds.includes(speed))) return null;
    const mass=2,k=shapes[shape].k,v=mode==='rolling'?radius*omega:speed;
    const inertia=k*mass*radius**2;
    const translation=.5*mass*v*v,rotation=.5*inertia*omega*omega;
    const center=inertia*omega,orbital=mass*radius*v,slip=v-radius*omega;
    return {mass,k,v,inertia,translation,rotation,total:translation+rotation,center,orbital,
      contact:center+orbital,slip,direction:slip>0?'right':slip<0?'left':'zero'};
  }
  function numberMatches(raw,expected){
    if(typeof raw!=='string'||!/^\d{1,5}(?:\.\d{1,3})?$/.test(raw.trim())) return false;
    return Math.abs(Number(raw)-expected)<.005;
  }
  function check(result,answers){
    if(!result||!answers||typeof answers!=='object') return null;
    return {total:numberMatches(answers.total,result.total),center:numberMatches(answers.center,result.center),
      contact:numberMatches(answers.contact,result.contact),direction:answers.direction===result.direction};
  }
  return {shapes,radii,angularSpeeds,speeds,analyze,check,numberMatches};
});
