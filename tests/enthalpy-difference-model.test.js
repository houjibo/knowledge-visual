'use strict';
const assert = require('node:assert/strict');
const model = require('../chemistry/uni/assets/enthalpy-difference-model.js');
let pairs = 0;
for (let a = -1000; a <= 1000; a += 10) for (let b = -1000; b <= 1000; b += 10) {
  const m = model.calculate(String(a), String(b));
  assert.equal(m.valid, true); assert.equal(m.deltaCents, 100 * b - 100 * a);
  assert.equal(m.kind, b < a ? 'exothermic' : b > a ? 'endothermic' : 'zero');
  assert.ok(m.axis.min < Math.min(a, b) && m.axis.max > Math.max(a, b));
  assert.ok(m.axis.ticks.length >= 3 && m.axis.ticks.length <= 9);
  for (let i = 1; i < m.axis.ticks.length; i++) assert.ok(m.axis.ticks[i] > m.axis.ticks[i - 1]);
  assert.ok(Object.isFrozen(m) && Object.isFrozen(m.axis) && Object.isFrozen(m.axis.ticks)); pairs++;
}
for (const [a, b, delta] of [['.01', '0', -1], ['0', '.01', 1], ['-0.01', '0.01', 2], ['999.99', '1000.00', 1], ['−200', '100', 30000], ['100.00', '100', 0]]) {
  const m = model.calculate(a, b); assert.equal(m.valid, true);assert.equal(m.deltaCents, delta);
  assert.ok(m.axis.min < Math.min(m.initial.cents, m.final.cents) / 100 && m.axis.max > Math.max(m.initial.cents, m.final.cents) / 100);
}
for (const v of ['', ' ', '1e309', 'Infinity', 'NaN', '0x10', '1,2', '1.001', '-1000.01', '1000.01', 0, null, undefined, '<img>']) {
  const m = model.calculate(v, '100'); assert.equal(m.valid, false);assert.equal(m.initial.valid, false);assert.equal('deltaCents' in m, false);
  assert.equal(model.calculate('100', v).valid, false);
}
for (let offset = -500; offset <= 500; offset++) assert.equal(model.calculate(String(100 + offset), String(-200 + offset)).deltaCents, -30000);
assert.equal(model.format(-1), '-0.01');assert.equal(model.format(0, true), '0.00');assert.equal(model.format(30000, true), '+300.00');assert.throws(() => model.format(Infinity));
console.log(`Relative enthalpy: ${pairs} independent state pairs, 1001 common reference shifts; exact hundredths, zero, invalid inputs, bounds and graduated axes passed.`);
