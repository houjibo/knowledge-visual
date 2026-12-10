(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SearchCostModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MAX_SIZE = 256;
  function validateSize(size) {
    if (!Number.isInteger(size) || size < 0 || size > MAX_SIZE) throw new RangeError('Size must be an integer from 0 to 256.');
  }
  function validateInput(size, target) {
    validateSize(size);
    if (!Number.isInteger(target) || target < 1 || target > 2 * size + 1) throw new RangeError('Target must be an integer from 1 to 2n+1.');
  }
  const interval = (low, high) => low > high ? null : {first: low + 1, last: high + 1, count: high - low + 1};
  function trace(size, target, algorithm) {
    validateInput(size, target);
    if (!['linear', 'binary'].includes(algorithm)) throw new RangeError('Choose linear or binary search.');
    let low = 0, high = size - 1, foundPosition = null;
    const rows = [];
    while (low <= high) {
      const index = algorithm === 'linear' ? low : Math.floor((low + high) / 2);
      const value = 2 * (index + 1), before = interval(low, high);
      const relation = target === value ? 'equal' : target < value ? 'less' : 'greater';
      if (relation === 'equal') foundPosition = index + 1;
      else if (algorithm === 'linear' || relation === 'greater') low = index + 1;
      else high = index - 1;
      rows.push({visit: rows.length + 1, position: index + 1, value, relation, before,
        after: foundPosition === null ? interval(low, high) : null});
      if (foundPosition !== null) break;
    }
    return {size, target, algorithm, rows, visits: rows.length, foundPosition};
  }
  function inspect(size, target) {
    validateInput(size, target);
    const linear = trace(size, target, 'linear'), binary = trace(size, target, 'binary');
    return {size, target, present: linear.foundPosition !== null, linear, binary,
      fewer: linear.visits < binary.visits ? 'linear' : linear.visits > binary.visits ? 'binary' : 'tie'};
  }
  function worstCounts(size) {
    validateSize(size);
    return {linear: size, binary: size === 0 ? 0 : size.toString(2).length};
  }
  function summarize(size, kind = 'all') {
    validateSize(size);
    if (!['all', 'found', 'missing'].includes(kind)) throw new RangeError('Choose all, found or missing cases.');
    const cases = [];
    for (let target = 1; target <= 2 * size + 1; target++) {
      const present = target % 2 === 0;
      if (kind === 'found' && !present || kind === 'missing' && present) continue;
      const result = inspect(size, target);
      cases.push({target, present, linear: result.linear.visits, binary: result.binary.visits});
    }
    const extremes = {};
    for (const algorithm of ['linear', 'binary']) {
      if (!cases.length) { extremes[algorithm] = {best: null, worst: null}; continue; }
      const counts = cases.map(row => row[algorithm]);
      const best = Math.min(...counts), worst = Math.max(...counts);
      extremes[algorithm] = {
        best: {visits: best, targets: cases.filter(row => row[algorithm] === best).map(row => row.target)},
        worst: {visits: worst, targets: cases.filter(row => row[algorithm] === worst).map(row => row.target)}
      };
    }
    return {size, kind, caseCount: cases.length, cases, extremes};
  }
  function parseCount(raw) {
    if (typeof raw !== 'string' || !/^(0|[1-9]\d*)$/.test(raw.trim())) return null;
    const value = Number(raw.trim());
    return Number.isSafeInteger(value) && value <= MAX_SIZE ? value : null;
  }
  function gradePrediction(size, target, answers) {
    validateInput(size, target);
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return {valid: false, code: 'answer-shape'};
    const linear = parseCount(answers.linear), binary = parseCount(answers.binary);
    if (linear === null || binary === null) return {valid: false, code: 'count-format'};
    const result = inspect(size, target);
    const correct = {linear: linear === result.linear.visits, binary: binary === result.binary.visits};
    return {valid: true, correct, allCorrect: correct.linear && correct.binary,
      expected: {linear: result.linear.visits, binary: result.binary.visits}};
  }
  return {MAX_SIZE, trace, inspect, summarize, worstCounts, parseCount, gradePrediction};
});
