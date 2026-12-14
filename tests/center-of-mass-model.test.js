const assert = require('node:assert/strict');
const {compute, LIMITS} = require('../physics/uni/assets/center-of-mass-model');

const initialWeightedState = compute({
  mass1: 1, mass2: 3, externalForce: 0, internalForce: 0.5, time: 0
});
assert.equal(initialWeightedState.centerPosition, 1);
assert.equal(initialWeightedState.totalMomentum, -2);
assert.equal(initialWeightedState.centerVelocity, -0.5);
assert.equal(initialWeightedState.centerAcceleration, 0);

const internalPair = compute({
  mass1: 2, mass2: 2, externalForce: 0, internalForce: 1, time: 1
});
assert.equal(internalPair.acceleration1, 0.5);
assert.equal(internalPair.acceleration2, -0.5);
assert.equal(internalPair.internalForceOn1 + internalPair.internalForceOn2, 0);
assert.equal(internalPair.centerAcceleration, 0);
assert.ok(Math.abs(internalPair.centerPosition) < 1e-12);
assert.equal(internalPair.centerVelocity, 0);

const externalAndInternal = compute({
  mass1: 2, mass2: 2, externalForce: 1, internalForce: 1, time: 1
});
assert.equal(externalAndInternal.acceleration1, 1);
assert.equal(externalAndInternal.acceleration2, -0.5);
assert.equal(externalAndInternal.centerAcceleration, 0.25);
assert.equal(externalAndInternal.centerAcceleration, externalAndInternal.externalForce / externalAndInternal.totalMass);
assert.ok(Math.abs(externalAndInternal.centerPosition - 0.125) < 1e-12);
assert.equal(externalAndInternal.centerVelocity, 0.25);

for (const mass1 of [1, 1.5, 2, 3, 4]) {
  for (const mass2 of [1, 2.5, 4]) {
    for (const externalForce of [-1, -0.5, 0, 0.5, 1]) {
      for (const internalForce of [-1, -0.5, 0, 0.5, 1]) {
        const result = compute({mass1, mass2, externalForce, internalForce, time: 0.7});
        assert.ok(Math.abs(result.mass1 * result.acceleration1 + result.mass2 * result.acceleration2 - externalForce) < 1e-12);
        assert.ok(Math.abs(result.centerAcceleration - externalForce / (mass1 + mass2)) < 1e-12);
        assert.ok(Math.abs(result.centerVelocity - result.totalMomentum / result.totalMass) < 1e-12);
      }
    }
  }
}

assert.deepEqual(LIMITS, {massMin: 1, massMax: 4, forceMin: -1, forceMax: 1, timeMin: 0, timeMax: 1});
for (const invalid of [undefined, NaN, Infinity, '2']) {
  assert.throws(() => compute({mass1: invalid, mass2: 2, externalForce: 0, internalForce: 0, time: 0}), TypeError);
}
for (const [name, value] of [
  ['mass1', 0], ['mass1', 4.5], ['mass2', 0.5],
  ['externalForce', -1.5], ['internalForce', 1.5], ['time', -0.1], ['time', 1.1]
]) {
  const params = {mass1: 2, mass2: 2, externalForce: 0, internalForce: 0, time: 0};
  params[name] = value;
  assert.throws(() => compute(params), RangeError, `${name}=${value} must be rejected`);
}

console.log('Two-particle center-of-mass model: weighted position, momentum, force cancellation, external acceleration, parameter matrix and bounds passed.');
