const assert = require('node:assert/strict');
const {test} = require('node:test');
const model = require('../ai/high/assets/judgment-tradeoffs-model.js');

test('capacity and missed cases follow the fixed scores and labels', () => {
  const defects = new Set([3, 5, 7, 9, 11, 12]);
  const count = threshold => {
    let review = 0, missed = 0;
    for (let score = 1; score <= 12; score++) {
      if (score >= threshold) review++;
      else if (defects.has(score)) missed++;
    }
    return {review, missed};
  };
  const actual = model.compare();
  assert.deepEqual(actual.low, count(4));
  assert.deepEqual(actual.high, count(9));
  assert.equal(actual.excess, 3);
  assert.equal(actual.remaining, 2);
  assert.equal(actual.capacity, 6);
  actual.low.review = 0;
  assert.equal(model.compare().low.review, 9);
});

test('each decision is checked independently and incorrect or absent answers fail', () => {
  const answers = {capacity: 'three-over', deployment: 'local-control', risk: 'misses-remain', pilot: 'local-review'};
  assert.deepEqual(model.check(answers), {capacity: true, deployment: true, risk: true, pilot: true});
  for (const key of Object.keys(answers)) {
    assert.equal(model.check({...answers, [key]: 'wrong'})[key], false);
    const incomplete = {...answers}; delete incomplete[key];
    assert.equal(model.check(incomplete)[key], false);
  }
  assert.deepEqual(Object.values(model.check({})), [false, false, false, false]);
});
