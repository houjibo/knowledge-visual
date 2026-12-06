(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KVStatisticsData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  function integer(n, min, max) {
    if (!Number.isInteger(n) || n < min || n > max) throw new RangeError('超出本演示整数窗口。');
  }
  function allocate(sizes, n) {
    if (!Array.isArray(sizes) || !sizes.length) throw new RangeError('需要总体各层人数。');
    sizes.forEach(x => integer(x, 0, 10000));
    const total = sizes.reduce((s, x) => s + x, 0);
    integer(n, 0, total);
    const ideal = sizes.map(x => total ? x * n / total : 0);
    const counts = ideal.map(Math.floor);
    const order = ideal.map((x, i) => ({i, remainder: x - counts[i]}))
      .sort((a, b) => b.remainder - a.remainder || a.i - b.i);
    const remaining = n - counts.reduce((s, x) => s + x, 0);
    for (let k = 0; k < remaining; k++) counts[order[k].i]++;
    return {ideal, counts, total, n};
  }
  function sample(size, n, random = Math.random) {
    integer(size, 0, 10000); integer(n, 0, size);
    const indices = Array.from({length: size}, (_, i) => i);
    for (let i = size - 1; i > 0; i--) {
      const u = random();
      if (typeof u !== 'number' || !Number.isFinite(u) || u < 0 || u >= 1) throw new RangeError('随机值须在[0,1)。');
      const j = Math.floor(u * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices.slice(0, n).sort((a, b) => a - b);
  }
  function summarize(data, bins) {
    integer(bins, 1, 100);
    if (!Array.isArray(data) || !data.length || data.length > 10000 || data.some(x => typeof x !== 'number' || !Number.isFinite(x) || Math.abs(x) > 1e6)) throw new RangeError('需要有限模拟数据（最多10000个，绝对值不超过一百万）。');
    const n = data.length, sorted = data.slice().sort((a, b) => a - b);
    const min = sorted[0], max = sorted[n - 1], constant = min === max;
    const lower = constant ? min - .5 : min, upper = constant ? max + .5 : max;
    const width = (upper - lower) / bins, counts = Array(bins).fill(0);
    for (const x of data) counts[Math.max(0, Math.min(bins - 1, Math.floor((x - lower) / width)))]++;
    const mean = data.reduce((s, x) => s + x, 0) / n;
    const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const variance = data.reduce((s, x) => s + (x - mean) ** 2, 0) / n;
    const frequencies = counts.map(x => x / n), density = frequencies.map(x => x / width);
    const intervals = counts.map((count, i) => ({lower: lower + i * width, upper: i === bins - 1 ? upper : lower + (i + 1) * width, count, frequency: frequencies[i], density: density[i], closedRight: i === bins - 1}));
    return {n, min, max, lower, upper, width, constant, counts, frequencies, density, intervals, mean, median, variance, std: Math.sqrt(variance)};
  }
  return Object.freeze({allocate, sample, summarize});
});
