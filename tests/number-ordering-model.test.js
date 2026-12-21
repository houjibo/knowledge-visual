const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../math/topics/numbers-within-10000/ordering-model.js');
test('compare by length or first different place, including equal numbers', () => {
  const expected = [['<','十位'],['<','length'],['<','十位'],['=','same']];
  assert.equal(model.count, expected.length);
  expected.forEach(([sign,reason], i) => {
    const c = model.get(i);
    assert.deepEqual([c.sign,c.reason],[sign,reason]);
    assert.equal(c.sign, c.pair[0] < c.pair[1] ? '<' : c.pair[0] > c.pair[1] ? '>' : '=');
  });
  for (const i of [-1,4,.1,'0',null]) assert.equal(model.get(i),null);
});
test('sort retains duplicates and does not mutate the original cards', () => {
  const numbers = [2304,2340,2304,2299];
  assert.deepEqual(model.sorted(numbers,'asc'),[2299,2304,2304,2340]);
  assert.deepEqual(model.sorted(numbers,'desc'),[2340,2304,2304,2299]);
  assert.deepEqual(numbers,[2304,2340,2304,2299]);
  assert.equal(model.sorted(numbers,'other'),null);
  assert.equal(model.sorted([0,1,2,10000],'asc'),null);
});
