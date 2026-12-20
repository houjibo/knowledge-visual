const test = require('node:test');
const assert = require('node:assert/strict');
const {calculate, matches} = require('../chemistry/uni/assets/faraday-yield-model.js');

test('charge, electrons and copper mass follow stoichiometry and efficiency', () => {
  for (const current of [0.5, 1, 2]) for (const minutes of [30, 60]) {
    const ideal = calculate({current, minutes, efficiency: 1});
    const reduced = calculate({current, minutes, efficiency: 0.8});
    assert.equal(ideal.charge, current * minutes * 60);
    assert.equal(ideal.electrons, ideal.charge / 96485);
    assert.equal(ideal.ideal, 63.55 * ideal.electrons / 2);
    assert.equal(reduced.deposited, ideal.ideal * 0.8);
  }
  assert.equal(calculate({current: 1, minutes: 60, efficiency: 1}).deposited.toFixed(2), '1.19');
});
test('rejects invalid scenarios and incomplete numeric answers', () => {
  assert.throws(() => calculate({current: 3, minutes: 60, efficiency: 1}), RangeError);
  assert.equal(matches('', 1.19, .005), false);
  assert.equal(matches('1e0', 1, .005), false);
  assert.equal(matches('1.19', 1.1855, .005), true);
  assert.equal(matches('1.10', 1.1855, .005), false);
});
