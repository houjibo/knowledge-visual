(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVMotionSafety=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const scenes={
    near:{name:'标线较近',available:7,reaction:1,deceleration:2},
    far:{name:'标线较远',available:12,reaction:1,deceleration:2},
  };
  const speeds=[2,4,6];
  function calculate(scene,speed){
    if(!scene||!speeds.includes(speed)||!Number.isFinite(scene.available)||scene.available<=0||
      !Number.isFinite(scene.reaction)||scene.reaction<0||!Number.isFinite(scene.deceleration)||scene.deceleration<=0) return null;
    const reactionDistance=speed*scene.reaction;
    const brakingDistance=speed*speed/(2*scene.deceleration);
    const stoppingDistance=reactionDistance+brakingDistance;
    const margin=scene.available-stoppingDistance;
    return {reactionDistance,brakingDistance,stoppingDistance,margin,
      plan:margin>0?'review':'adjust'};
  }
  return {scenes,speeds,calculate};
});
