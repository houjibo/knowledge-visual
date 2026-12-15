const assert=require('node:assert/strict');
const {scenes,speeds,calculate}=require('../physics/high/assets/motion-safety-model.js');
for(const scene of Object.values(scenes)) for(const v of speeds){
  const s=calculate(scene,v);
  assert.equal(s.reactionDistance,v*scene.reaction);
  assert.equal(s.brakingDistance,v*v/(2*scene.deceleration));
  assert.equal(s.margin,scene.available-s.stoppingDistance);
  assert.equal(s.plan,s.margin>0?'review':'adjust');
}
assert.deepEqual(calculate(scenes.near,4),{reactionDistance:4,brakingDistance:4,stoppingDistance:8,margin:-1,plan:'adjust'});
assert.equal(calculate(scenes.far,4).margin,4);
assert.equal(calculate(scenes.far,6).plan,'adjust');
assert.equal(calculate({...scenes.near,deceleration:0},4),null);
assert.equal(calculate(scenes.near,NaN),null);
console.log('Motion safety: six bounded scenarios and invalid inputs checked.');
