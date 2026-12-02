const assert = require('node:assert/strict');
const model = require('../math/high/assets/period-proof-model');

const sin = model.inspect({family: 'sin', amplitude: 1, omega: 3, phaseQuarter: 1, shiftNumerator: 2, shiftDenominator: 3});
assert.deepEqual(sin.phase, {numerator: 2, denominator: 1});
assert.deepEqual(sin.leastPi, {numerator: 2, denominator: 3});
assert.equal(sin.period, true);
assert.equal(sin.least, 'yes');
assert.match(sin.proof, /任意实数 x/);
assert.match(sin.proof, /0<S<2π\/3/);
assert.match(sin.proof, /Acos\(ωS\)≠A/);
const cos = model.inspect({family: 'cos', amplitude: 2, omega: 2, phaseQuarter: 0, shiftNumerator: 2, shiftDenominator: 1});
assert.equal(cos.period, true);
assert.equal(cos.least, 'no');
assert.deepEqual(cos.leastPi, {numerator: 1, denominator: 1});
assert.match(cos.proof, /0<S<π/);
const zero = model.inspect({family: 'sin', amplitude: 0, omega: 3, phaseQuarter: 1, shiftNumerator: 1, shiftDenominator: 4});
assert.equal(zero.period, true);
assert.equal(zero.least, 'none');
assert.equal(zero.reason, 'zero');
assert.ok(zero.remainder > 0);
const tangentPole = model.inspect({family: 'tan', amplitude: 0, omega: 2, phaseQuarter: 0, shiftNumerator: 1, shiftDenominator: 4});
assert.equal(tangentPole.period, false);
assert.equal(tangentPole.witness.kind, 'domain');
assert.deepEqual(tangentPole.witness.xPi, {numerator: 0, denominator: 1});
const tangentPeriod = model.inspect({family: 'tan', amplitude: 0, omega: 2, phaseQuarter: 0, shiftNumerator: 1, shiftDenominator: 2});
assert.equal(tangentPeriod.period, true);
assert.equal(tangentPeriod.least, 'yes');
assert.match(tangentPeriod.proof, /0<S<π\/2/);
assert.match(tangentPeriod.proof, /极点/);

let count = 0;
for (const family of model.families) for (const amplitude of [0, 1, 2]) for (const omega of [1, 2, 3, 4])
for (const phaseQuarter of [-2, -1, 0, 1, 2]) for (let shiftNumerator = 1; shiftNumerator <= 12; shiftNumerator++)
for (let shiftDenominator = 1; shiftDenominator <= 12; shiftDenominator++) {
  const input = {family, amplitude, omega, phaseQuarter, shiftNumerator, shiftDenominator};
  const result = model.inspect(input);
  const base = family === 'tan' ? 1 : 2;
  const expectedPeriod = amplitude === 0 && family !== 'tan' || omega * shiftNumerator % (base * shiftDenominator) === 0;
  assert.equal(result.period, expectedPeriod);
  assert.equal(model.gcd(result.phase.numerator, result.phase.denominator), 1);
  assert.equal(result.phase.numerator / result.phase.denominator, omega * shiftNumerator / shiftDenominator);
  if (!result.period && family === 'tan') {
    const x = result.witness.xPi.numerator / result.witness.xPi.denominator;
    const phase = phaseQuarter / 4;
    assert.ok(Math.abs((omega * (x + shiftNumerator / shiftDenominator) + phase) - 0.5) < 1e-9);
    assert.ok(Math.abs(Math.cos(Math.PI * (omega * x + phase))) > 1e-8);
  }
  if (!result.period && family !== 'tan') assert.ok(Math.abs(result.witness.before - result.witness.after) > 1e-8);
  const checked = model.check(input, {phaseNumerator: String(result.phase.numerator), phaseDenominator: String(result.phase.denominator),
    period: result.period ? 'yes' : 'no', least: result.least, reason: result.reason});
  assert.equal(checked.status, 'correct');
  count++;
}
assert.equal(count, 25920);
assert.equal(model.check({}, {}).status, 'invalid');
assert.equal(model.check({family:'sin',amplitude:1,omega:1,phaseQuarter:0,shiftNumerator:1,shiftDenominator:2}, {}).status, 'incomplete');
assert.throws(() => model.inspect({family:'sin',amplitude:1,omega:1,phaseQuarter:0,shiftNumerator:0,shiftDenominator:2}), RangeError);
console.log(`period proof model: ${count} parameter combinations passed`);
