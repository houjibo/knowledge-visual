'use strict';
const assert = require('node:assert/strict');
const {example, profile, checkAnswer} = require('../chemistry/uni/assets/catalysis-model.js');
assert.deepEqual(example, {delta: -40, forward: 80, catalyzed: 50});
const sample = profile(-40, 80, 50);
assert.deepEqual(sample, {
  reactant: 0, product: -40, delta: -40,
  uncatalyzed: {peak: 80, forward: 80, reverse: 120},
  catalyzed: {peak: 50, forward: 50, reverse: 90}
});
let cases = 0;
for (let delta = -40; delta <= 40; delta += 5) {
  for (let forward = 40; forward <= 120; forward += 5) {
    for (let cat = 5; cat <= 100; cat += 5) {
      const p = profile(delta, forward, cat);
      const valid = forward > Math.max(0, delta) && cat > Math.max(0, delta) && cat < forward;
      assert.equal(Boolean(p), valid);
      if (p) {
        for (const path of [p.uncatalyzed, p.catalyzed]) {
          assert.equal(path.forward - path.reverse, delta);
          assert.equal(path.peak - p.product, path.reverse);
        }
        assert.ok(p.catalyzed.forward < p.uncatalyzed.forward);
        assert.ok(p.catalyzed.reverse < p.uncatalyzed.reverse);
      }
      cases++;
    }
  }
}
for (const values of [[NaN, 80, 50], [0, Infinity, 50], [-40, 80, 80], [40, 40, 30]]) {
  assert.equal(profile(...values), null);
}
assert.equal(checkAnswer('90', 'same', 'same'), true);
for (const values of [['50','same','same'], ['90','change','same'], ['90','same','change'], ['', '', '']]) {
  assert.equal(checkAnswer(...values), false);
}
console.log('Catalysis: ' + cases + ' profiles, energy differences and answer boundaries checked.');
