const assert = require('node:assert/strict');
const {test} = require('node:test');
const model = require('../chemistry/uni/assets/ideal-equilibrium-model.js');
const near = (a, b) => assert.ok(Math.abs(a - b) <= 1e-10 * Math.max(1, Math.abs(a), Math.abs(b)), a + ' versus ' + b);

test('standard free energy and equilibrium ratios match independent equations', () => {
  for (const T of [200, 500, 1000]) for (const H of [-100, -40, 0, 25, 100]) {
    const m = model.create(T, H, 0.35);
    near(m.deltaG, H * 1000 - 50 * T);
    near(Math.log(m.K), -(H * 1000 - 50 * T) / (8.314 * T));
    near(m.forwardConstant / m.reverseConstant / m.K, 1);
    near(m.forwardConstant + m.reverseConstant, 1);
    near(m.equilibriumA + m.equilibriumC, 1);
    near(m.forwardConstant * m.equilibriumA, m.reverseConstant * m.equilibriumC);
  }
});

test('time evolution conserves concentration and agrees with first-order rates', () => {
  for (const fraction of [0, 0.25, 0.5, 1]) {
    const m = model.create(500, 25, fraction);
    for (const t of [0, 0.5, 5, 100]) {
      const state = m.at(t);
      near(state.a + state.c, 1);
      near(state.c, 0.5 + (fraction - 0.5) * Math.exp(-t));
      near(state.forward, 0.5 * state.a);
      near(state.reverse, 0.5 * state.c);
    }
  }
});

test('direction uses initial Q and handles endpoints and equilibrium', () => {
  assert.equal(model.create(500, 25, 0).direction, 'forward');
  assert.equal(model.create(500, 25, 1).direction, 'reverse');
  assert.equal(model.create(500, 25, 0.5).direction, 'equilibrium');
  assert.equal(model.create(500, 25, 1).Q, Infinity);
  assert.throws(() => model.create(0, 25, 0), RangeError);
  assert.throws(() => model.create(500, 25, 1.1), RangeError);
  assert.throws(() => model.create(500, NaN, 0), RangeError);
  assert.throws(() => model.create(500, 25, 0).at(-1), RangeError);
});
