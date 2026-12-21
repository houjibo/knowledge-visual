const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../physics/middle/assets/liquid-density-model.js');

test('same vessel readings yield liquid mass and density', () => {
  const expected = [[42, 92, 50, 50, 1], [36.4, 76.4, 50, 40, .8], [51.2, 111.2, 60, 60, 1]];
  assert.equal(model.count, expected.length);
  expected.forEach(([empty, filled, volume, mass, density], i) => {
    const sample = model.calculate(i);
    assert.deepEqual([sample.empty, sample.filled, sample.volume, sample.mass, sample.density],
      [empty, filled, volume, mass, density]);
  });
  for (const bad of [-1, 3, .5, null, '0', NaN]) assert.equal(model.calculate(bad), null);
});

test('accepts equivalent decimal readings and rejects empty or malformed input', () => {
  for (const value of ['1', '1.00', ' 1.0 ']) assert.equal(model.matches(value, 1), true);
  for (const value of ['', ' ', '1e0', '-1', '1,0', '1x', null, 1]) assert.equal(model.matches(value, 1), false);
});
