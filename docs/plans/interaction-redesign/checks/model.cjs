const assert = require('node:assert/strict');
const { start, transfer, measure, grade } = require('../demo/lever-model.js');
let count = 0;
for (let a = 1; a <= 8; a++) for (let b = 1; b <= 8; b++)
  for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) {
    const test = measure({ left:i, right:j, forceL:a, forceR:b });
    const net = b * j - a * i;
    assert.equal(test.direction, net < 0 ? 'left' : net > 0 ? 'right' : 'even');
    assert.equal(test.R - test.L, net);
    count++;
  }
assert.deepEqual([measure(start()).L, measure(start()).R], [16,12]);
assert.equal(measure(transfer()).direction, 'left');
for (const position of [1,2,3,4,5]) {
  for (const reason of ['force', 'moments', 'distance']) {
    assert.equal(grade(position, reason), position < 2 ? 'right' :
      position > 2 ? 'left' : reason === 'moments' ? 'correct' : 'reason');
  }
}
assert.equal(grade(2, ''), 'incomplete');
for (const bad of [0, 6, NaN, 1.1, '2', Infinity, null]) {
  assert.throws(() => measure({...start(), left:bad}), RangeError);
}
for (const bad of [-1, 0, 9, '3', NaN, 1.1]) {
  assert.throws(() => measure({...start(), forceR:bad}), RangeError);
}
console.log(count + ' configurations, two scenarios, transfer decisions and invalid inputs passed');
