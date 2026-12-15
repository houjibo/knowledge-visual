const assert = require('node:assert/strict');
const model = require('../chemistry/middle/assets/label-comparison-model.js');

assert.equal(model.carbonateFormulaMass, 100);
assert.equal(model.calculate(model.samples.A).carbonatePercent, 60);
assert.ok(Math.abs(model.calculate(model.samples.A).calciumGrams - 0.36) < 1e-10);
assert.ok(Math.abs(model.calculate(model.samples.B).calciumGrams - 0.44) < 1e-10);
assert.ok(Math.abs(model.calculate(model.samples.B).carbonatePercent - 55) < 1e-10);
for (const sample of [null, {}, {tabletGrams: 0, carbonateGrams: 0},
  {tabletGrams: 1, carbonateGrams: 2}, {tabletGrams: 1, carbonateGrams: -1},
  {tabletGrams: Infinity, carbonateGrams: 1}, {tabletGrams: '1', carbonateGrams: 1}]) {
  assert.equal(model.calculate(sample), null);
}
const correct = {ingredient: 'CaCO3', percentA: '60', percentB: '55', calciumA: '0.36',
  calciumB: '0.44', equalMass: 'A', perTablet: 'B'};
assert.ok(Object.values(model.check(correct)).every(Boolean));
for (const key of Object.keys(correct)) {
  const result = model.check({...correct, [key]: ''});
  assert.equal(result[key], false);
  assert.equal(Object.values(result).filter(value => !value).length, 1);
}
for (const value of [' ', 'NaN', 'Infinity', '-60', '600']) {
  assert.equal(model.check({...correct, percentA: value}).percentA, false);
}
assert.ok(Object.isFrozen(model.samples.A));
console.log('Food label calculations and independent answer boundaries passed.');
