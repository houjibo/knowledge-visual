const assert = require('node:assert/strict');
const model = require('../math/high/assets/power-five-graph-model');

assert.deepEqual(model.cases.map(item => item.formula), ['y=x', 'y=1/x', 'y=x²', 'y=√x', 'y=x³']);
for (const item of model.cases) {
  const exact = {domain: item.domain, parity: item.parity, trend: item.trend};
  assert.equal(model.check(item.id, exact).status, 'correct');
  assert.equal(model.check(item.id, {...exact, domain: ''}).status, 'incomplete');
  assert.deepEqual(model.check(item.id, {...exact, parity: 'wrong'}).wrong, ['parity']);
}
assert.deepEqual(model.cases.map(item => model.evaluate(item.id, -1)), [-1, -1, 1, null, -1]);
assert.deepEqual(model.cases.map(item => model.evaluate(item.id, 0)), [0, null, 0, 0, 0]);
assert.deepEqual(model.cases.map(item => model.evaluate(item.id, 1)), [1, 1, 1, 1, 1]);
assert.deepEqual(model.cases.map(item => model.evaluate(item.id, 2)), [2, 0.5, 4, Math.sqrt(2), 8]);
assert.equal(model.graphSegments('reciprocal').length, 2);
assert(model.graphSegments('reciprocal')[0].every(point => point.x < 0));
assert(model.graphSegments('reciprocal')[1].every(point => point.x > 0));
assert.equal(model.graphSegments('root').length, 1);
assert.deepEqual(model.graphSegments('root')[0][0], {x: 0, y: 0});
for (const item of model.cases) {
  const points = model.graphSegments(item.id).flat();
  assert(points.every(point => point.x >= -2 && point.x <= 2 && point.y >= -2 && point.y <= 2));
}
const rows = model.comparisonRows();
assert.deepEqual(rows.map(row => row.label), ['-1', '0', '1/4', '1', '2']);
assert.deepEqual(rows[1].values, {linear: '0', reciprocal: '未定义', square: '0', root: '0', cube: '0'});
assert.equal(rows[2].values.root, '0.5');
assert.equal(rows[2].values.cube, '0.015625');
assert.equal(rows[4].values.root, '≈1.414');
assert.throws(() => model.evaluate('root', Infinity), RangeError);
assert.throws(() => model.graphSegments('missing'), RangeError);
console.log('power five graph model: five functions, discontinuities, sample values and feedback passed');
