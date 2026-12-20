(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AiResourceModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const small = [[12, 0], [22, 0], [32, 0], [68, 1], [78, 1], [88, 1]];
  const sets = {
    clean: small,
    noisy: small.map(([score, label]) => [score, score === 32 || score === 68 ? 1 - label : label]),
    expanded: [[10, 0], [15, 0], [22, 0], [28, 0], [32, 0], [35, 0],
      [65, 1], [68, 1], [72, 1], [78, 1], [85, 1], [90, 1]]
  };
  const holdout = [[18, 0], [28, 0], [38, 0], [62, 1], [72, 1], [82, 1]];
  const devices = [
    {id: 'local', label: '本机', rate: 3000, overhead: 0},
    {id: 'cloud', label: '云端服务', rate: 12000, overhead: 0.2},
    {id: 'cluster', label: '共享计算集群', rate: 60000, overhead: 0.8}
  ];

  function predict(samples, score) {
    // Equal distances use the earlier reference record.
    let nearest = samples[0];
    for (const sample of samples.slice(1)) {
      if (Math.abs(sample[0] - score) < Math.abs(nearest[0] - score)) nearest = sample;
    }
    return nearest[1];
  }

  function evaluate({dataset, requests, sensitivity}) {
    if (!Object.hasOwn(sets, dataset) || ![10, 1000].includes(requests) ||
        !['public', 'restricted'].includes(sensitivity)) throw new RangeError('invalid scenario');
    const samples = sets[dataset];
    const cases = holdout.map(([score, actual]) => ({score, actual, predicted: predict(samples, score)}));
    const correct = cases.filter(item => item.actual === item.predicted).length;
    const distances = samples.length * requests;
    const options = devices.map(device => ({
      ...device, seconds: distances / device.rate + device.overhead,
      eligible: sensitivity === 'public' || device.id === 'local'
    }));
    const fastest = options.filter(option => option.eligible)
      .reduce((best, option) => option.seconds < best.seconds ? option : best).id;
    return {reference: samples.map(([score, label]) => ({score, label})), sampleCount: samples.length,
      cases, correct, total: cases.length, distances, options, fastest};
  }

  return {evaluate, predict};
});
