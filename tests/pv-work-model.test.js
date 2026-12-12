'use strict';
const assert = require('node:assert/strict');
const model = require('../chemistry/uni/assets/pv-work-model.js');
const close = (a, b, tol = 1e-7) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const known = {isothermal: [30, 100 / 3, 1098.61228866811, 0, 1098.61228866811],
  adiabatic: [30, 21.479800499241813, 889.0149625568645, -889.0149625568645, 0],
  isobaric: [30, 100, 2000, 5000, 7000], isochoric: [10, 150, 0, 1250, 1250]};
for (const [kind, expected] of Object.entries(known)) {
  const m = model.calculate(kind);
  [m.endVolume, m.endPressure, m.workJ, m.deltaUJ, m.heatJ].forEach((v, i) => close(v, expected[i]));
}
let states = 0, quadratures = 0;
for (const kind of model.kinds) for (let tenth = 50; tenth <= 400; tenth++) for (const pressure of [50, 100, 150, 200]) {
  const v = tenth / 10, m = model.calculate(kind, v, pressure);
  assert.equal(m.points.length, 101);
  close(m.points[0].volumeL, 10); close(m.points[0].pressureKPa, 100);
  close(m.points[100].volumeL, m.endVolume); close(m.points[100].pressureKPa, m.endPressure);
  close(m.deltaUJ, m.heatJ - m.workJ);
  for (const p of m.points) {
    assert.ok(p.volumeL >= 5 && p.volumeL <= 40 && p.pressureKPa > 0 && p.pressureKPa < 300);
    if (kind === 'isothermal') close(p.pressureKPa * p.volumeL, 1000);
    if (kind === 'adiabatic') close(p.pressureKPa * p.volumeL ** 1.4, 100 * 10 ** 1.4);
    if (kind === 'isobaric') close(p.pressureKPa, 100);
    if (kind === 'isochoric') close(p.volumeL, 10);
  }
  if (kind === 'isochoric') { close(m.workJ, 0); close(m.deltaUJ, 25 * (pressure - 100)); }
  else {
    assert.equal(Math.sign(m.workJ), Math.sign(v - 10));
    // Independently integrate pressure in Pa against volume in m³ using Simpson's rule.
    // This checks both the analytic work and the kPa·L → J conversion.
    if (pressure === 100) {
      const end = v / 1000, start = 0.01, steps = 1000, h = (end - start) / steps;
      const p = vm3 => kind === 'isothermal' ? 100000 * .01 / vm3
        : kind === 'adiabatic' ? 100000 * (.01 / vm3) ** 1.4 : 100000;
      let sum = p(start) + p(end);
      for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * p(start + i * h);
      close(m.workJ, h * sum / 3, 1e-8); quadratures++;
    }
  }
  if (kind === 'isothermal') close(m.deltaUJ, 0);
  if (kind === 'adiabatic') { close(m.heatJ, 0); assert.equal(Math.sign(m.deltaUJ), -Math.sign(v - 10) || 0); }
  assert.ok(Object.isFrozen(m) && Object.isFrozen(m.points) && Object.isFrozen(m.points[0]));
  states++;
}
for (const kind of model.kinds) for (const value of [NaN, Infinity, -1, 0, 4.99, 40.01, '30', null]) assert.throws(() => model.calculate(kind, value));
for (const value of [NaN, Infinity, 49, 201, '100']) assert.throws(() => model.calculate('isochoric', 30, value));
assert.throws(() => model.calculate('unknown'));
assert.equal(model.formatEnergy(1098.61228866811), '+1.099 kJ');
assert.equal(model.formatEnergy(-2000), '-2.000 kJ');
assert.equal(model.formatEnergy(-0.0001), '0.000 kJ');
assert.throws(() => model.formatEnergy(Infinity));
console.log(`P–V work: ${states} process states, ${quadratures} independent SI quadratures; endpoints, invariants, signs, first-law balances, bounds and immutable data passed.`);
