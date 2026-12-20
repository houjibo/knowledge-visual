const test = require('node:test');
const assert = require('node:assert/strict');
const {describe, check} = require('../math/topics/ordinal-numbers/ordinal-order-model.js');

test('total and ordinal follow direction and changes to the row', () => {
  for (const [row, total, left, right] of [
    ['original', 5, 2, 4], ['front', 6, 3, 4], ['removed', 4, 2, 3]
  ]) {
    assert.equal(describe({row, direction: 'left'}).total, total);
    assert.equal(describe({row, direction: 'right'}).total, total);
    assert.equal(describe({row, direction: 'left'}).position, left);
    assert.equal(describe({row, direction: 'right'}).position, right);
  }
});

test('empty, fractional and incorrect answers do not pass', () => {
  const scenario = {row: 'original', direction: 'left'};
  assert.equal(check(scenario, '', '2').totalCorrect, false);
  assert.equal(check(scenario, '5', '2.0').positionCorrect, false);
  assert.equal(check(scenario, '5', '4').positionCorrect, false);
  assert.equal(check(scenario, '5', '2').positionCorrect, true);
  assert.throws(() => describe({row: '__proto__', direction: 'left'}), RangeError);
  assert.throws(() => describe({row: 'original', direction: 'up'}), RangeError);
});
