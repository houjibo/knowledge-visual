const assert = require('node:assert/strict');
const m = require('../physics/uni/assets/pulley-constraint-model');
for (const m1 of [2,4,6]) for (const m2 of [2,4,6]) {
  const {a1,a2,tension:T} = m.solve(m1,m2);
  assert.ok(Math.abs(a1 + 2*a2) < 1e-10);
  assert.ok(Math.abs(m1*9.8 - T - m1*a1) < 1e-10);
  assert.ok(Math.abs(m2*9.8 - 2*T - m2*a2) < 1e-10);
  assert.ok(T > 0);
}
assert.equal(m.solve(2,4).a2, 0);
assert.equal(m.solve(2,6).a2, 1.4000000000000001);
assert.deepEqual(m.displacement(5), {delta1:-10,delta2:5});
assert.throws(() => m.solve(0,2), RangeError);
assert.throws(() => m.displacement(NaN), RangeError);
console.log('Pulley constraint model passed.');
