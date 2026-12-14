const assert = require('node:assert/strict');
const {compute} = require('../physics/uni/assets/point-particle-angular-momentum-model');

const reference = compute({mass: 2, speed: 3, x: -2, impactParameter: 1});
assert.equal(reference.momentumMagnitude, 6);
assert.equal(reference.momentArm, 1);
assert.equal(reference.angularMomentumZ, -6);
assert.equal(reference.angularMomentumMagnitude, 6);
assert.equal(reference.direction, 'into-plane');
assert.deepEqual([reference.x, reference.y, reference.momentumX, reference.momentumY], [-2, 1, 6, 0]);

for (const x of [-4, -0.25, 0, 1.5, 4]) {
  const result = compute({mass: 2, speed: 3, x, impactParameter: 1});
  assert.equal(result.angularMomentumZ, -6, `Lz should not change as x changes (${x})`);
}

const above = compute({mass: 2, speed: 3, x: 0, impactParameter: 1});
const below = compute({mass: 2, speed: 3, x: 0, impactParameter: -1});
const throughOrigin = compute({mass: 2, speed: 3, x: 5, impactParameter: 0});
const stationary = compute({mass: 2, speed: 0, x: -3, impactParameter: 1});
assert.equal(above.angularMomentumZ, -6);
assert.equal(above.direction, 'into-plane');
assert.equal(below.angularMomentumZ, 6);
assert.equal(below.direction, 'out-of-plane');
assert.equal(throughOrigin.angularMomentumZ, 0);
assert.equal(throughOrigin.direction, 'zero');
assert.equal(stationary.angularMomentumZ, 0);
assert.equal(stationary.direction, 'zero');

for (const [mass, speed, impactParameter, expected] of [
  [4, 3, 1, -12], [2, 1.5, 1, -3], [2, 3, 0.5, -3]
]) {
  assert.equal(compute({mass, speed, x: 2, impactParameter}).angularMomentumZ, expected);
}

for (const value of [undefined, NaN, Infinity, '2']) {
  assert.throws(() => compute({mass: value, speed: 3, x: 0, impactParameter: 1}), TypeError);
  assert.throws(() => compute({mass: 2, speed: value, x: 0, impactParameter: 1}), TypeError);
  assert.throws(() => compute({mass: 2, speed: 3, x: value, impactParameter: 1}), TypeError);
  assert.throws(() => compute({mass: 2, speed: 3, x: 0, impactParameter: value}), TypeError);
}
for (const [mass, speed] of [[0, 3], [-1, 3], [2, -1]]) {
  assert.throws(() => compute({mass, speed, x: 0, impactParameter: 1}), RangeError);
}
assert.throws(() => compute({mass: Number.MAX_VALUE, speed: 2, x: 0, impactParameter: 1}), RangeError);

console.log('Point-particle angular momentum model: sign, zero, path invariance, scaling, finite-input and physical-boundary cases passed.');
