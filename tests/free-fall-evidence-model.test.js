const assert = require('node:assert/strict');
const m = require('../physics/high/assets/free-fall-evidence-model');
assert.equal(m.distance(0, Infinity), 0);
assert.equal(m.distance(0.5, Infinity), 1.225);
assert.equal(m.distance(1, Infinity), 4.9);
assert.equal(m.distance(1, Infinity) / m.distance(0.5, Infinity), 4);
for (const speed of [12, 35]) {
  assert.ok(Math.abs(m.distance(0, speed)) < 1e-12);
  assert.ok(m.distance(1, speed) < m.distance(1, Infinity));
  assert.ok(m.distance(1, speed) / m.distance(0.5, speed) < 4);
}
assert.ok(m.distance(1, 12) < m.distance(1, 35));
assert.deepEqual(m.records('vacuum').map(r => r.time), [0, 0.25, 0.5, 0.75, 1]);
assert.equal(m.records('air')[4].distances.length, 2);
for (const args of [[-1, 12], [NaN, 12], [1, 0], [1, NaN]]) assert.throws(() => m.distance(...args), RangeError);
assert.throws(() => m.records('missing'), RangeError);
console.log('Free-fall evidence model passed.');
