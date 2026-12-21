'use strict';
const assert = require('node:assert/strict');
const model = require('../physics/middle/assets/lever-model.js');
for (let left = 5; left <= 30; left += 5) for (let right = 5; right <= 30; right += 5)
  for (let forceL = 10; forceL <= 200; forceL += 5) for (let forceR = 10; forceR <= 200; forceR += 5) {
    const result = model.measure({left, right, forceL, forceR});
    const delta = forceL * left - forceR * right;
    assert.equal(result.delta, delta);
    assert.equal(result.direction, delta === 0 ? 'even' : delta > 0 ? 'left' : 'right');
  }
assert.equal(model.measure({left:7,right:10,forceL:15,forceR:10}).direction,'left');
assert.equal(model.measure({left:7,right:10,forceL:15,forceR:10}).delta,5);
const state=model.defaultState();
assert.equal(state.left+state.right,30);
assert.equal(model.adjustPivot(state,.55),true);
assert.equal(state.left+state.right,30);
assert.equal(state.left,17);
assert.deepEqual(model.pivotLimits({left:5,right:5,forceL:50,forceR:100}),{min:5,max:5,total:10});
assert.equal(model.setPivotArm(state,22),true);
assert.deepEqual([state.left,state.right], [22,8]);
assert.equal(model.setPivotArm(state,30),true);
assert.deepEqual([state.left,state.right], [25,5]);
assert.deepEqual(model.parseInput('0.7'),{valid:true,value:7});
assert.equal(model.parseInput('0.4').valid,false);
assert.equal(model.parseInput('').valid,false);
for(const state of [{left:4,right:10,forceL:15,forceR:10},{left:20,right:10,forceL:0,forceR:10},{left:20,right:10,forceL:15,forceR:205},{left:20,right:10,forceL:15.5,forceR:10}]) assert.throws(()=>model.measure(state),RangeError);
console.log('54,756 bounded force/arm combinations and decimal torque passed');
