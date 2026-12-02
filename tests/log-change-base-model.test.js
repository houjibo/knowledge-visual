const assert = require('node:assert/strict');
const model = require('../math/high/assets/log-change-base-model');

let cases = 0;
for (const base of [0.25, 0.5, 2, 4, 10]) {
  for (const argument of [0.125, 0.5, 1, 3, 8, 100]) {
    const state = model.inspect(base, argument);
    assert.equal(state.status, 'ready');
    assert(Math.abs(Math.pow(base, state.value) - argument) / argument < 1e-10);
    assert(Math.abs(state.value - state.lgValue) < 1e-10);
    const sign = argument === 1 ? 'zero' : (base > 1) === (argument > 1) ? 'positive' : 'negative';
    assert.equal(state.sign, sign);
    for (const reference of ['ln', 'lg']) {
      const answer = {reference, sign, numerator: 'argument', denominator: 'base'};
      assert.equal(model.check(base, argument, answer).status, 'correct');
      assert.deepEqual(model.check(base, argument, {...answer, denominator: 'argument'}).wrong, ['换底分母']);
      assert.equal(model.check(base, argument, {...answer, sign: ''}).status, 'incomplete');
      cases++;
    }
  }
}
for (const [a, n, status, clue] of [
  ['', 8, 'incomplete', '填写底数'], [4, '', 'incomplete', '真数'],
  [0, 8, 'invalid', '正数'], [-2, 8, 'invalid', '正数'],
  [1, 8, 'invalid', '不能等于 1'], [4, 0, 'invalid', '真数'], [4, -8, 'invalid', '真数'],
  [Infinity, 8, 'invalid', '有限'], [4, Infinity, 'invalid', '有限']
]) {
  const result = model.inspect(a, n);
  assert.equal(result.status, status);
  assert(result.feedback.includes(clue));
}
assert.equal(model.inspect(0.5, 8).value, -3);
assert.equal(model.inspect(4, 8).value, 1.5);
assert.equal(model.format(1.5), '1.500000');
console.log(`log change of base model: ${cases} reference checks, inverse and domain boundaries passed`);
