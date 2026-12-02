const assert = require('node:assert/strict');
const model = require('../math/high/assets/piecewise-model-builder');

const taxi = {kind: 'continuous', start: '0', startClosed: 'no', end: '8', endClosed: 'yes',
  boundary: '3', boundaryBranch: 'first', firstSlope: '0', firstIntercept: '10',
  secondSlope: '2', secondIntercept: '4'};
const print = {kind: 'discrete', start: '1', startClosed: 'yes', end: '15', endClosed: 'yes',
  boundary: '10', boundaryBranch: 'first', firstSlope: '2', firstIntercept: '0',
  secondSlope: '1', secondIntercept: '10'};

assert.equal(model.check('taxi', taxi).status, 'correct');
assert.deepEqual(model.check('taxi', taxi).table, [
  {input: 2.9, value: 10}, {input: 3, value: 10}, {input: 3.1, value: 10.2}
]);
assert.equal(model.valueAt('taxi', 0), null);
assert.equal(model.valueAt('taxi', 3), 10);
assert.equal(model.valueAt('taxi', 8), 20);
assert.equal(model.valueAt('taxi', 8.1), null);
assert.equal(model.check('taxi', {...taxi, startClosed: 'yes'}).wrongField, 'startClosed');
assert.equal(model.check('taxi', {...taxi, secondIntercept: '10'}).wrongField, 'secondIntercept');
assert.equal(model.check('taxi', {...taxi, end: ''}).status, 'incomplete');
assert.equal(model.check('taxi', {...taxi, end: '8.5'}).status, 'invalid');
assert.equal(model.check('taxi', {...taxi, end: '101'}).status, 'invalid');

assert.equal(model.check('print', print).status, 'correct');
assert.deepEqual(model.check('print', print).table, [
  {input: 9, value: 18}, {input: 10, value: 20}, {input: 11, value: 21}
]);
assert.equal(model.valueAt('print', 10.5), null);
assert.equal(model.valueAt('print', 0), null);
assert.equal(model.valueAt('print', 15), 25);
assert.equal(model.check('print', {...print, kind: 'continuous'}).wrongField, 'kind');
assert.equal(model.check('print', {...print, boundaryBranch: 'second'}).wrongField, 'boundaryBranch');
assert.throws(() => model.getScenario('unknown'), RangeError);
console.log('piecewise model builder: passed');
