(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports
    ? require('./threshold-errors-model.js') : root.ThresholdErrorsModel);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HighAiJudgmentModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function (thresholdModel) {
  'use strict';

  const capacity = 6;
  const decisions = Object.freeze({
    capacity: 'three-over',
    deployment: 'local-control',
    risk: 'misses-remain',
    pilot: 'local-review'
  });

  function compare() {
    const low = thresholdModel.evaluate(4);
    const high = thresholdModel.evaluate(9);
    return {
      capacity,
      low: {review: low.predictedPositive, missed: low.fn},
      high: {review: high.predictedPositive, missed: high.fn},
      excess: Math.max(0, low.predictedPositive - capacity),
      remaining: Math.max(0, capacity - high.predictedPositive)
    };
  }

  function check(answers) {
    return Object.fromEntries(Object.entries(decisions).map(([key, value]) => [key, answers[key] === value]));
  }

  return Object.freeze({compare, check});
});
