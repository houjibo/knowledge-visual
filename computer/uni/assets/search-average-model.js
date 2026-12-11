(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./search-cost-model.js'));
  else root.SearchAverageModel = factory(root.SearchCostModel);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (search) {
  'use strict';
  const MAX_SIZE = 8, MAX_WEIGHT = 100, MAX_ANSWER_PART = 1000000;
  const available = !!search && typeof search.inspect === 'function';
  function gcd(a, b) { while (b) { const r = a % b; a = b; b = r; } return a; }
  function ratio(numerator, denominator) {
    const divisor = gcd(numerator, denominator);
    return {numerator: numerator / divisor, denominator: denominator / divisor};
  }
  function freeze(value) {
    if (value && typeof value === 'object') { for (const child of Object.values(value)) freeze(child); Object.freeze(value); }
    return value;
  }
  function invalid(code) { return freeze({valid: false, code}); }
  function group(rows, totalWeight, kind) {
    const selected = rows.filter(row => kind === 'all' || row.present === (kind === 'found'));
    const support = selected.filter(row => row.weight > 0);
    const mass = selected.reduce((sum, row) => sum + row.weight, 0);
    const expected = {}, fullDomain = {}, positiveSupport = {};
    for (const algorithm of ['linear', 'binary']) {
      const sum = selected.reduce((value, row) => value + row.weightedCost[algorithm], 0);
      expected[algorithm] = mass > 0 ? ratio(sum, mass) : null;
      const bounds = items => items.length ? {
        best: Math.min(...items.map(row => row.checks[algorithm])),
        worst: Math.max(...items.map(row => row.checks[algorithm]))
      } : {best: null, worst: null};
      fullDomain[algorithm] = bounds(selected); positiveSupport[algorithm] = bounds(support);
    }
    return {kind, eventCount: selected.length, supportedEventCount: support.length, mass,
      probability: ratio(mass, totalWeight), defined: mass > 0, expected, fullDomain, positiveSupport};
  }
  function inspect(size, weights) {
    if (!Number.isInteger(size) || size < 0 || size > MAX_SIZE) return invalid('size');
    if (!Array.isArray(weights) || weights.length !== 2 * size + 1) return invalid('weights-shape');
    for (let i = 0; i < weights.length; i++) {
      if (!Number.isInteger(weights[i]) || weights[i] < 0 || weights[i] > MAX_WEIGHT) return invalid('weight');
    }
    size = size === 0 ? 0 : size;
    weights = weights.map(value => value === 0 ? 0 : value);
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    if (totalWeight === 0) return invalid('zero-mass');
    if (!available) return invalid('dependency-unavailable');
    const rows = [];
    for (let i = 0; i < weights.length; i++) {
      const target = i + 1, present = target % 2 === 0;
      let result;
      try { result = search.inspect(size, target); } catch (_) { return invalid('dependency-result'); }
      const linear = result && result.linear && result.linear.visits;
      const binary = result && result.binary && result.binary.visits;
      if (!result || result.present !== present || !Number.isInteger(linear) || !Number.isInteger(binary)
          || linear < (size ? 1 : 0) || binary < (size ? 1 : 0) || linear > size || binary > size) return invalid('dependency-result');
      const weight = weights[i];
      rows.push({target, present, weight, probability: ratio(weight, totalWeight),
        checks: {linear, binary}, weightedCost: {linear: weight * linear, binary: weight * binary},
        contribution: {linear: ratio(weight * linear, totalWeight), binary: ratio(weight * binary, totalWeight)}});
    }
    const divisor = weights.reduce(gcd, 0);
    return freeze({valid: true, size, totalWeight, weights: Array.from(weights),
      signature: JSON.stringify({size, weights: weights.map(value => value / divisor)}), rows,
      groups: Object.fromEntries(['all', 'found', 'missing'].map(kind => [kind, group(rows, totalWeight, kind)]))});
  }
  function part(raw) {
    if (typeof raw !== 'string' || !/^(0|[1-9]\d*)$/.test(raw.trim())) return null;
    const value = Number(raw.trim());
    return Number.isSafeInteger(value) && value <= MAX_ANSWER_PART ? value : null;
  }
  function parseFraction(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const numerator = part(raw.numerator), denominator = part(raw.denominator);
    return numerator === null || denominator === null || denominator === 0 ? null : freeze(ratio(numerator, denominator));
  }
  function gradePrediction(size, weights, answers, kind = 'all') {
    const report = inspect(size, weights);
    if (!report.valid) return report;
    if (!['all', 'found', 'missing'].includes(kind)) return invalid('group-kind');
    if (!report.groups[kind].defined) return invalid('undefined-conditional-mean');
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return invalid('answer-shape');
    const linear = parseFraction(answers.linear), binary = parseFraction(answers.binary);
    if (!linear || !binary) return invalid('fraction-format');
    const expected = report.groups[kind].expected;
    const equal = (a, b) => a.numerator * b.denominator === b.numerator * a.denominator;
    const correct = {linear: equal(linear, expected.linear), binary: equal(binary, expected.binary)};
    return freeze({valid: true, kind, signature: report.signature, correct,
      allCorrect: correct.linear && correct.binary, expected});
  }
  return freeze({MAX_SIZE, MAX_WEIGHT, MAX_ANSWER_PART, available, inspect, parseFraction, gradePrediction});
});
