const test = require('node:test');
const assert = require('node:assert/strict');
const {evaluate, predict} = require('../computer/high/assets/ai-resource-model.js');

test('reference labels and holdout remain independent of deployment', () => {
  const clean = evaluate({dataset: 'clean', requests: 10, sensitivity: 'public'});
  const noisy = evaluate({dataset: 'noisy', requests: 10, sensitivity: 'public'});
  const restricted = evaluate({dataset: 'clean', requests: 1000, sensitivity: 'restricted'});
  assert.equal(clean.correct, 6);
  assert.equal(noisy.correct, 2);
  assert.deepEqual(clean.cases, restricted.cases);
  assert.equal(predict([[10, 0], [20, 1]], 15), 0);
});

test('counts, overhead, permitted deployments and fastest option are consistent', () => {
  const small = evaluate({dataset: 'clean', requests: 10, sensitivity: 'public'});
  const large = evaluate({dataset: 'clean', requests: 1000, sensitivity: 'public'});
  const expanded = evaluate({dataset: 'expanded', requests: 1000, sensitivity: 'public'});
  const restricted = evaluate({dataset: 'expanded', requests: 1000, sensitivity: 'restricted'});
  assert.equal(small.fastest, 'local');
  assert.equal(large.fastest, 'cloud');
  assert.equal(expanded.fastest, 'cluster');
  assert.equal(restricted.fastest, 'local');
  assert.equal(expanded.distances, 12000);
  assert.equal(expanded.correct, 6);
  assert.deepEqual(restricted.options.map(o => o.eligible), [true, false, false]);
  for (const option of expanded.options) {
    assert.equal(option.seconds, expanded.distances / option.rate + option.overhead);
  }
});

test('rejects unsupported inputs', () => {
  for (const scenario of [
    {dataset: '__proto__', requests: 10, sensitivity: 'public'},
    {dataset: 'clean', requests: 0, sensitivity: 'public'},
    {dataset: 'clean', requests: 10, sensitivity: 'unknown'}
  ]) assert.throws(() => evaluate(scenario), RangeError);
});
