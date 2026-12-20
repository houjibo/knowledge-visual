const {test}=require('node:test');
const assert=require('node:assert/strict');
const model=require('../physics/high/assets/particle-argument-model.js');

test('the reference points determine when train length matters',()=>{
  const stations=model.analyze('stations');
  assert.equal(stations.model,'point');
  assert.equal(stations.distance,12000);
  for(const [id,span] of [['platform',180],['tunnel',450]]){
    const c=model.analyze(id);
    assert.equal(c.model,'extended');
    assert.equal(c.distance,span+120);
    assert.equal(c.distance-c.pointDistance,120);
  }
  assert.throws(()=>model.analyze('unknown'));
});
