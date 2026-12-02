const assert = require('node:assert/strict');
const model = require('../math/high/assets/exp-power-extension-model');

let cases = 0;
for (const id of ['four', 'quarter']) {
  const base = model.getBase(id).value;
  for (let m = -3; m <= 3; m++) for (let n = 1; n <= 4; n++) {
    const state = model.rational(id, m, n);
    assert(Math.abs(state.value - Math.pow(base, m / n)) < 1e-10);
    assert(Math.abs(Math.pow(state.positiveRoot, n) - base) < 1e-10);
    assert(Math.abs(Math.pow(state.value, n) - Math.pow(base, m)) < 1e-10);
    const relation = m === 0 ? 'equal' : (base > 1) === (m > 0) ? 'greater' : 'less';
    assert.equal(state.relation, relation);
    assert.deepEqual(state.laws, {product: m + 1, quotient: m - 1, power: m});
    const answer = {relation, product: String(m + 1), quotient: String(m - 1), power: String(m)};
    assert.equal(model.checkRational(id, m, n, answer).status, 'correct');
    assert.deepEqual(model.checkRational(id, m, n, {...answer, quotient: 'wrong'}).wrong, ['除法']);
    assert.equal(model.checkRational(id, m, n, {...answer, power: ''}).status, 'incomplete');
    cases++;
  }
  let previousWidth = Infinity;
  for (let level = 0; level < 4; level++) {
    const bounds = model.realBounds(id, level);
    assert(bounds.squareProof.lower < bounds.squareProof.target);
    assert(bounds.squareProof.target < bounds.squareProof.upper);
    const trueValue = Math.pow(base, Math.SQRT2);
    assert(bounds.minValue < trueValue && trueValue < bounds.maxValue);
    assert(bounds.width < previousWidth);
    previousWidth = bounds.width;
    assert.equal(model.checkReal(id, level, bounds.smallerPower).status, 'correct');
    assert.equal(model.checkReal(id, level, bounds.smallerPower === 'lower' ? 'upper' : 'lower').status, 'wrong');
  }
}
assert.deepEqual([model.rational('four', -1, -2).numerator, model.rational('four', -1, -2).denominator], [1, 2]);
assert.equal(model.rational('quarter', -1, 2).value, 2);
assert.equal(model.checkRational('quarter', -1, 2, {relation: 'greater', product: 0, quotient: -2, power: -1}).status, 'correct');
assert.equal(model.checkReal('four', 0, '').status, 'incomplete');
assert.equal(model.checkRational('four', 1, 0, {}).status, 'invalid');
assert.throws(() => model.rational('four', 0.5, 2), RangeError);
assert.throws(() => model.rational('four', 1, 0), RangeError);
assert.throws(() => model.rational('missing', 1, 2), RangeError);
assert.throws(() => model.realBounds('four', 4), RangeError);
console.log(`exponential power extension model: ${cases} rational cases, eight exact bounds and feedback passed`);
