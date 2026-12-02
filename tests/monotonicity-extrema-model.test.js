const assert = require('node:assert/strict');
const model = require('../math/high/assets/monotonicity-extrema-model');

const real = {incStart: '0', incStartClosed: 'no', incEnd: '3', incEndClosed: 'yes', incRelation: 'lt',
  decStart: '3', decStartClosed: 'yes', decEnd: '6', decEndClosed: 'no', decRelation: 'gt',
  maxValue: '9', maxAt: '3', maxRelation: 'le', minStatus: 'none',
  lowerValue: '0', lowerRelation: 'gt', minWhere: 'none'};
const extended = {...real, incStartClosed: 'yes', decEndClosed: 'yes',
  minStatus: 'attained', lowerRelation: 'ge', minWhere: 'both'};

assert.equal(model.valueAt('real', 0), null);
assert.equal(model.valueAt('real', 6), null);
assert.equal(model.valueAt('real', 3), 9);
assert.equal(model.valueAt('real', 0.1), 0.59);
assert.equal(model.valueAt('real', -0.1), null);
assert.equal(model.valueAt('extended', 0), 0);
assert.equal(model.valueAt('extended', 6), 0);
assert.equal(model.probe('real', 0).included, false);
assert.equal(model.probe('extended', 0).included, true);
assert.equal(model.check('real', real).status, 'correct');
assert.match(model.check('real', real).symbol, /∀x₁,x₂∈\(0,3\]/);
assert.match(model.check('real', real).extrema, /没有最小值/);
assert.equal(model.check('extended', extended).status, 'correct');
assert.match(model.check('extended', extended).extrema, /x=0 和 x=6/);
assert.equal(model.check('real', {...real, minStatus: 'attained'}).wrongField, 'minStatus');
assert.match(model.check('real', {...real, minStatus: 'attained'}).feedback, /0 不属于/);
assert.equal(model.check('real', {...real, incRelation: 'gt'}).wrongField, 'incRelation');
assert.equal(model.check('real', {...real, maxRelation: 'lt'}).wrongField, 'maxRelation');
assert.equal(model.check('real', {...real, lowerRelation: 'ge'}).wrongField, 'lowerRelation');
assert.equal(model.check('extended', {...extended, decEndClosed: 'no'}).wrongField, 'decEndClosed');
assert.equal(model.check('real', {...real, maxValue: ''}).status, 'incomplete');
assert.equal(model.check('real', {...real, maxValue: '9.5'}).status, 'invalid');
assert.throws(() => model.getMode('unknown'), RangeError);
console.log('monotonicity and extrema model: passed');
