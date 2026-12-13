const assert = require('node:assert/strict');
const model = require('../math/uni/assets/limit-neighborhood-model.js');
const ids = ['sin(x)/x','x²','(x²-1)/(x-1)','√x','x·sin(1/x)'];
assert.deepEqual(Object.keys(model.definitions), ids);

// Independent evaluation uses the original expressions at moderate nonzero points.
const references = {
  'sin(x)/x': {x0: 0, limit: 1, f: x => Math.sin(x) / x},
  'x²': {x0: 2, limit: 4, f: x => x ** 2},
  '(x²-1)/(x-1)': {x0: 1, limit: 2, f: x => (x ** 2 - 1) / (x - 1)},
  '√x': {x0: 1, limit: 1, f: x => x >= 0 ? Math.sqrt(x) : NaN},
  'x·sin(1/x)': {x0: 0, limit: 0, f: x => x * Math.sin(1 / x)},
};
let automaticCases = 0, manualCases = 0, independentPoints = 0;
for (const id of ids) {
  const ref = references[id];
  for (let hundredths = 1; hundredths <= 200; hundredths++) {
    const eps = hundredths / 100;
    const delta = model.automaticDelta(id, eps);
    const result = model.analyze(id, eps, delta);
    assert.equal(result.status, 'certified');
    assert.equal(result.observation.witness, null);
    assert(delta >= 0.001 && delta <= 2);
    // Different denominators and near-boundary values from the internal sampling grid.
    for (const fraction of [1/47, 1/31, 7/31, 23/31, 46/47, 0.999999]) {
      for (const sign of [-1,1]) {
        const x = ref.x0 + sign * delta * fraction;
        const y = ref.f(x);
        if (Number.isFinite(y)) {
          assert(Math.abs(y - ref.limit) < eps, id + ' independent auto point');
          independentPoints++;
        }
      }
    }
    automaticCases++;
  }
  for (const eps of [0.01,0.02,0.05,0.1,0.5,1,1.5,2]) {
    for (const delta of [0.001,0.01,0.05,0.1,0.25,0.5,1,1.5,2]) {
      const result = model.analyze(id, eps, delta);
      if (result.observation.witness) {
        const point = result.observation.witness;
        assert(point.distance > 0 && point.distance < delta, 'witness is strictly inside');
        assert(Number.isFinite(ref.f(point.x)) && point.error >= eps);
        assert(Math.abs(ref.f(point.x) - point.value) < 1e-10);
        assert.equal(result.status, 'counterexample');
      }
      if (result.certified) {
        for (const fraction of [1/47,17/47,46/47,0.999999]) {
          for (const sign of [-1,1]) {
            const x = ref.x0 + sign * delta * fraction, y = ref.f(x);
            if (Number.isFinite(y)) { assert(Math.abs(y - ref.limit) < eps); independentPoints++; }
          }
        }
      }
      manualCases++;
    }
  }
}
// The original false rejection: endpoints do not belong to this neighborhood.
for (const eps of [0.01,0.1,0.5,1,2]) {
  const r = model.analyze('(x²-1)/(x-1)', eps, eps);
  assert.equal(r.status, 'certified');
  assert.equal(r.observation.witness, null);
  assert.equal(r.observation.checked, 1022);
}
const outside = model.analyze('(x²-1)/(x-1)', 0.5, 0.51);
assert.equal(outside.status, 'counterexample');
assert(outside.observation.witness.distance < 0.51 && outside.observation.witness.error >= 0.5);
// A conservative sufficient condition is not a necessary condition.
for (const [id,eps,delta] of [['sin(x)/x',1,2], ['x²',0.5,0.1214], ['x·sin(1/x)',1,2]]) {
  const r = model.analyze(id,eps,delta);
  assert.equal(r.certified,false); assert.equal(r.observation.witness,null); assert.equal(r.status,'unresolved');
}
// The internal finite grid actually misses this narrow violating interval.
assert((2 + 0.1214 * 0.99999) ** 2 - 4 > 0.5);
assert.equal(model.analyze('x²',0.41,0.1).status,'certified');
assert.equal(model.analyze('x²',0.4099999999999999,0.1).certified,false);
const rootDomain = model.analyze('√x',2,2);
assert.equal(rootDomain.status,'certified'); assert(rootDomain.observation.excludedDomain > 0);
assert.equal(rootDomain.observation.witness,null);
assert(Number.isNaN(model.value('(x²-1)/(x-1)',1)));
assert(Number.isNaN(model.value('sin(x)/x',0)));
assert(Number.isNaN(model.value('√x',-0.01)));
assert.equal(model.value('x·sin(1/x)',0),0);
for (const x of [1-1e-12,1+1e-12]) assert.equal(model.value('(x²-1)/(x-1)',x),x+1);
for (const bad of [undefined,null,'0.5',0,-1,0.009,2.01,NaN,Infinity]) {
  assert.throws(()=>model.automaticDelta('x²',bad),RangeError);
  assert.throws(()=>model.analyze('x²',bad,0.1),RangeError);
}
for (const bad of [undefined,null,'0.5',0,-1,0.0009,2.01,NaN,Infinity]) assert.throws(()=>model.analyze('x²',0.5,bad),RangeError);
for (const bad of ['unknown','__proto__','toString']) assert.throws(()=>model.analyze(bad,0.5,0.1),RangeError);
assert(Object.isFrozen(model) && Object.isFrozen(model.definitions['x²'].proof));
const frozen=model.analyze('x²',0.5,0.5); assert(Object.isFrozen(frozen.observation.witness));
console.log(`Limit neighborhood: ${automaticCases} automatic and ${manualCases} manual cases, ${independentPoints} independently evaluated points; strict endpoints, real-domain exclusion, conservative unknowns and state/input boundaries passed. Finite points are regression evidence, not a universal proof.`);
