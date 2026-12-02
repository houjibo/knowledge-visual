const assert = require('node:assert/strict');
const model = require('../math/high/assets/exp-log-plot-model');

let cases = 0;
for (const family of ['exp', 'log']) for (const baseId of ['two', 'half']) {
  const base = model.bases[baseId].value;
  const xs = family === 'exp' ? [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2]
    : [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  for (const x of xs) {
    const expected = family === 'exp' ? Math.pow(base, x) : Math.log(x) / Math.log(base);
    assert(Math.abs(model.expectedY(family, baseId, x) - expected) < 1e-12);
    assert.equal(model.checkPoint(family, baseId, x, expected).status, 'correct');
    assert.equal(model.checkPoint(family, baseId, x, expected + 0.051).status, 'wrong');
    assert.equal(model.checkPoint(family, baseId, x, expected + 0.05).status, 'correct');
    cases++;
  }
  const sampleX = family === 'exp' ? [-1, 0, 1] : [0.5, 1, 2];
  const points = sampleX.map(x => model.checkPoint(family, baseId, x, model.expectedY(family, baseId, x)).point);
  const direction = base > 1 ? 'increasing' : 'decreasing';
  const specialReason = family === 'exp' ? 'exp-zero' : 'log-one';
  assert.equal(model.checkTrend(family, baseId, points, {direction, specialReason}).status, 'correct');
  assert.deepEqual(model.checkTrend(family, baseId, points, {direction: 'wrong', specialReason}).wrong, ['单调方向']);
  assert.equal(model.checkTrend(family, baseId, points.slice(1), {direction, specialReason}).status, 'incomplete');
  assert.equal(model.checkTrend(family, baseId, [{...points[0]}, {...points[1], x: points[1].x + 1e-10}, {...points[2]}], {direction, specialReason}).status, 'incomplete');
  assert.equal(model.checkPoint(family, baseId, sampleX[0] + 0.25, 0, points).status, 'duplicate');
}
assert.equal(model.checkPoint('log', 'two', 0, 0).status, 'invalid');
assert.equal(model.checkPoint('log', 'two', -1, 0).status, 'invalid');
assert.equal(model.checkPoint('log', 'two', 0.2, 0).status, 'invalid');
assert.equal(model.checkPoint('exp', 'two', 2.1, 4).status, 'invalid');
assert.equal(model.checkPoint('exp', 'two', '', 1).status, 'incomplete');
assert.throws(() => model.expectedY('log', 'two', 0), RangeError);
assert.throws(() => model.setup('exp', 'bad'), RangeError);
console.log(`exp/log self plotting model: ${cases} point cases, four trend combinations and boundaries passed`);
