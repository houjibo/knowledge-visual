const assert = require('node:assert/strict');
const model = require('../math/high/assets/exp-log-base-model');

for (const family of ['exp', 'log']) for (let tenths = 1; tenths <= 50; tenths++) {
  const result = model.inspect(family, tenths / 10);
  assert.equal(result.valid, tenths !== 10);
  assert.equal(result.direction, tenths === 10 ? 'invalid' : tenths < 10 ? 'decreasing' : 'increasing');
  assert.equal(result.point, tenths === 10 ? 'none' : family === 'exp' ? 'zero-one' : 'one-zero');
  assert.equal(model.check(family, tenths / 10, {direction: result.direction, point: result.point}).status, 'correct');
}
assert.match(model.inspect('exp', 1).reason, /常数式/);
assert.match(model.inspect('log', 1).reason, /无定义/);
assert.match(model.inspect('log', 0.5).reason, /反函数/);
assert.equal(model.check('exp', 2, {direction: 'decreasing', point: 'one-zero'}).wrong.length, 2);
assert.equal(model.check('log', 2, {}).status, 'incomplete');
for (const base of [0, -1, 1.05, 5.1, NaN, Infinity]) assert.throws(() => model.inspect('exp', base), RangeError);
assert.throws(() => model.inspect('other', 2), RangeError);
console.log('exponential/logarithm base model: 100 slider cases passed');
