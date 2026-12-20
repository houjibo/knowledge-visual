(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVContact=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const mass=2,gravity=10,muS=.5,muK=.3;
  const angles=[0,15,25,'limit',30,40];
  function solve(angle,motion){
    if(!angles.includes(angle)||!['rest','sliding'].includes(motion))throw Error('Invalid scenario');
    const theta=angle==='limit'?Math.atan(muS):angle*Math.PI/180;
    const normal=mass*gravity*Math.cos(theta),down=mass*gravity*Math.sin(theta);
    const maximum=muS*normal,limit=down<=maximum+1e-10;
    const staticState=motion==='rest'&&limit;
    const friction=staticState?down:muK*normal;
    const acceleration=staticState?0:(down-friction)/mass;
    return {theta,normal,down,maximum,friction,acceleration,
      state:staticState?'static':motion==='rest'?'starts':'kinetic',
      direction:friction<1e-10?'none':'up',
      accelerationDirection:Math.abs(acceleration)<1e-10?'zero':acceleration>0?'down':'up'};
  }
  return {mass,gravity,muS,muK,angles,solve};
});
