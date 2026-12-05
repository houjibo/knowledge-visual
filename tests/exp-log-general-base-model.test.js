const assert = require('node:assert/strict');
const model = require('../math/high/assets/exp-log-plot-model');

let cases = 0;
for (const rawBase of ['3', '0.8', String(1 + Number.EPSILON), String(Number.MIN_VALUE), String(Number.MAX_VALUE)]) {
  for (const family of ['exp', 'log']) {
    const config = model.setup(family, rawBase);
    const {xMin, xMax, yMin, yMax} = config.viewport;
    assert([xMin, xMax, yMin, yMax, config.spacing].every(Number.isFinite));
    assert(xMin < config.family.specialX && config.family.specialX < xMax);
    assert(yMin < yMax);
    const xs = family === 'exp' ? [-xMax / 2, 0, xMax / 2] : [0.5, 1, 2];
    const points = xs.map(x => {
      const expected = model.expectedY(family, rawBase, x);
      const independent = family === 'exp' ? Math.pow(Number(rawBase), x) : Math.log(x) / Math.log(Number(rawBase));
      assert(Math.abs(expected - independent) <= 1e-12 * Math.max(1, Math.abs(independent)));
      assert(expected > yMin && expected < yMax);
      const result = model.checkPoint(family, rawBase, String(x), model.format(expected));
      assert.equal(result.status, 'correct', `${family} ${rawBase} x=${x}: ${result.feedback}`);
      assert(result.tolerance > 0 && Number.isFinite(result.tolerance));
      return result.point;
    });
    const direction = config.base.value > 1 ? 'increasing' : 'decreasing';
    const specialReason = family === 'exp' ? 'exp-zero' : 'log-one';
    assert.equal(model.checkTrend(family, rawBase, points, {direction, specialReason}).status, 'correct');
    assert.equal(model.checkTrend(family, rawBase, points, {direction: direction === 'increasing' ? 'decreasing' : 'increasing', specialReason}).status, 'wrong');
    assert.equal(model.checkPoint(family, rawBase, xs[0] + config.spacing / 2, 0, points).status, 'duplicate');
    if (family === 'exp') {
      assert(Math.abs(model.expectedY(family, rawBase, xMin) * model.expectedY(family, rawBase, xMax) - 1) < 1e-10);
    }
    cases++;
  }
}

assert.equal(model.setup('exp', 'two').spacing, 0.5);
assert.equal(model.pointTolerance(model.setup('exp', 'two'), 1), 0.05);
const tinyLog = model.setup('log', String(Number.MAX_VALUE));
assert(model.pointTolerance(tinyLog, model.expectedY('log', String(Number.MAX_VALUE), 2)) < 0.001);
assert.equal(model.checkPoint('log', String(Number.MAX_VALUE), 2, 0.01).status, 'wrong');
for (const invalid of ['', '0', '-2', '1', 'Infinity', 'NaN', 'abc']) {
  assert.throws(() => model.setup('exp', invalid), RangeError);
  assert.equal(model.checkPoint('exp', invalid, 0, 1).status, 'invalid');
}
assert.equal(model.checkPoint('log', '3', 0, 0).status, 'invalid');
assert.throws(() => model.expectedY('log', '3', 0), RangeError);
assert.throws(() => model.expectedY('exp', '3', model.setup('exp', '3').viewport.xMax * 1.01), RangeError);

console.log(`exp/log general base model: ${cases} extreme and near-one configurations passed`);
