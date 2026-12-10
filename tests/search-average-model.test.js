'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const model = require('../computer/uni/assets/search-average-model.js');

// Independent decision-tree depths: found keys live at internal nodes, absent gaps at leaves.
function oracle(size) {
  const binary = new Map();
  function tree(first, last, depth) {
    if (first > last) { binary.set(2 * first - 1, depth); return; }
    const middle = Math.floor((first + last) / 2);
    binary.set(2 * middle, depth + 1);
    tree(first, middle - 1, depth + 1); tree(middle + 1, last, depth + 1);
  }
  tree(1, size, 0);
  return Array.from({length: 2 * size + 1}, (_, i) => ({target: i + 1,
    present: (i + 1) % 2 === 0, linear: (i + 1) % 2 === 0 ? (i + 1) / 2 : size,
    binary: binary.get(i + 1)}));
}
function fraction(actual, numerator, denominator) {
  assert.ok(actual && Number.isSafeInteger(actual.numerator) && actual.numerator >= 0);
  assert.ok(Number.isSafeInteger(actual.denominator) && actual.denominator > 0);
  assert.equal(BigInt(actual.numerator) * BigInt(denominator), BigInt(numerator) * BigInt(actual.denominator));
  let a = BigInt(actual.numerator), b = BigInt(actual.denominator);
  while (b) { const rest = a % b; a = b; b = rest; }
  assert.equal(a, 1n, 'canonical fraction must be reduced');
}
let validDistributions = 0, checkedRows = 0, checkedGroups = 0;
function verify(size, weights, scale = false) {
  const before = Array.from(weights), report = model.inspect(size, weights), expected = oracle(size);
  assert.equal(report.valid, true); assert.deepEqual(Array.from(weights), before);
  assert.equal(report.rows.length, 2 * size + 1);
  const mass = weights.reduce((sum, w) => sum + w, 0); assert.equal(report.totalWeight, mass);
  for (const [i, row] of report.rows.entries()) {
    const wanted = expected[i]; assert.equal(row.target, wanted.target); assert.equal(row.present, wanted.present);
    assert.equal(row.weight, weights[i]); fraction(row.probability, weights[i], mass);
    for (const method of ['linear', 'binary']) {
      assert.equal(row.checks[method], wanted[method]);
      assert.equal(row.weightedCost[method], weights[i] * wanted[method]);
      fraction(row.contribution[method], BigInt(weights[i]) * BigInt(wanted[method]), mass);
    }
    checkedRows++;
  }
  for (const kind of ['all', 'found', 'missing']) {
    const indices = expected.map((_, i) => i).filter(i => kind === 'all' || expected[i].present === (kind === 'found'));
    const support = indices.filter(i => weights[i] > 0), selectedMass = indices.reduce((sum, i) => sum + weights[i], 0);
    const group = report.groups[kind]; assert.equal(group.eventCount, indices.length);
    assert.equal(group.supportedEventCount, support.length); assert.equal(group.mass, selectedMass);
    assert.equal(group.defined, selectedMass > 0); fraction(group.probability, selectedMass, mass);
    for (const method of ['linear', 'binary']) {
      const sum = indices.reduce((value, i) => value + BigInt(weights[i]) * BigInt(expected[i][method]), 0n);
      if (selectedMass) fraction(group.expected[method], sum, selectedMass);
      else assert.equal(group.expected[method], null, 'zero probability does not define a conditional mean');
      for (const [key, selected] of [['fullDomain', indices], ['positiveSupport', support]]) {
        assert.equal(group[key][method].best, selected.length ? Math.min(...selected.map(i => expected[i][method])) : null);
        assert.equal(group[key][method].worst, selected.length ? Math.max(...selected.map(i => expected[i][method])) : null);
      }
      if (selectedMass) {
        const mean = group.expected[method], bounds = group.positiveSupport[method];
        assert.ok(mean.numerator >= bounds.best * mean.denominator && mean.numerator <= bounds.worst * mean.denominator);
      }
    }
    checkedGroups++;
  }
  if (scale) {
    const scaled = model.inspect(size, weights.map(w => w * 5));
    assert.equal(scaled.signature, report.signature);
    assert.deepEqual(scaled.groups.all.expected, report.groups.all.expected);
  }
  assert.ok(Object.isFrozen(report) && Object.isFrozen(report.weights) && Object.isFrozen(report.rows[0].contribution.linear));
  validDistributions++; return report;
}
for (let size = 0; size <= 4; size++) {
  const count = 2 * size + 1, limit = 3 ** count;
  for (let mask = 1; mask < limit; mask++) {
    let rest = mask; const weights = [];
    for (let i = 0; i < count; i++) { weights.push(rest % 3); rest = Math.floor(rest / 3); }
    verify(size, Object.freeze(weights), mask % 127 === 0);
  }
}
for (let size = 5; size <= 8; size++) {
  const length = 2 * size + 1;
  verify(size, Array(length).fill(100));
  verify(size, Array.from({length}, (_, i) => i % 2 ? 17 : 0));
  verify(size, Array.from({length}, (_, i) => i % 2 ? 0 : 97));
  for (let i = 0; i < length; i++) verify(size, Array.from({length}, (_, j) => i === j ? 100 : 0));
}
const weights = predicate => Array.from({length: 15}, (_, i) => predicate(i + 1) ? 1 : 0);
const successful = verify(7, weights(t => t % 2 === 0));
fraction(successful.groups.all.expected.linear, 4, 1); fraction(successful.groups.all.expected.binary, 17, 7);
assert.equal(successful.groups.missing.expected.linear, null);
const absent = verify(7, weights(t => t % 2 === 1));
fraction(absent.groups.all.expected.linear, 7, 1); fraction(absent.groups.all.expected.binary, 3, 1);
assert.equal(absent.groups.found.expected.binary, null);
const uniform = verify(7, weights(() => true));
fraction(uniform.groups.missing.probability, 8, 15);
fraction(uniform.groups.all.expected.linear, 28, 5); fraction(uniform.groups.all.expected.binary, 41, 15);
const first = verify(7, weights(t => t === 2)), middle = verify(7, weights(t => t === 8));
fraction(first.groups.all.expected.linear, 1, 1); fraction(first.groups.all.expected.binary, 3, 1);
fraction(middle.groups.all.expected.linear, 4, 1); fraction(middle.groups.all.expected.binary, 1, 1);
assert.deepEqual(first.groups.all.fullDomain, middle.groups.all.fullDomain);
assert.notDeepEqual(first.groups.all.positiveSupport, middle.groups.all.positiveSupport);
assert.notEqual(first.signature, middle.signature);
// Equal failure probability does not determine binary cost: absent gaps can have different depths.
const leftGap = model.inspect(8, Array.from({length: 17}, (_, i) => i === 0 ? 1 : 0));
const rightGap = model.inspect(8, Array.from({length: 17}, (_, i) => i === 16 ? 1 : 0));
assert.deepEqual(leftGap.groups.missing.probability, rightGap.groups.missing.probability);
fraction(leftGap.groups.missing.probability, 1, 1);
fraction(leftGap.groups.all.expected.linear, 8, 1); fraction(rightGap.groups.all.expected.linear, 8, 1);
fraction(leftGap.groups.all.expected.binary, 3, 1); fraction(rightGap.groups.all.expected.binary, 4, 1);
assert.deepEqual(leftGap.groups.all.fullDomain, rightGap.groups.all.fullDomain);
assert.equal(leftGap.groups.missing.positiveSupport.binary.worst, 3);
assert.equal(rightGap.groups.missing.positiveSupport.binary.worst, 4);

const answer = (ln, ld, bn, bd) => ({linear: {numerator: String(ln), denominator: String(ld)}, binary: {numerator: String(bn), denominator: String(bd)}});
assert.equal(model.gradePrediction(7, weights(() => true), answer(56, 10, 82, 30)).allCorrect, true);
assert.equal(model.gradePrediction(7, weights(() => true), answer(0, 1, 0, 1)).allCorrect, false);
assert.equal(model.gradePrediction(7, weights(t => t % 2 === 0), answer(0, 1, 0, 1), 'missing').code, 'undefined-conditional-mean');
assert.equal(model.gradePrediction(0, [1], answer(0, 1, 0, 1), 'found').code, 'undefined-conditional-mean');
assert.equal(model.gradePrediction(0, [1], answer(0, 1, 0, 1)).allCorrect, true);
assert.equal(model.gradePrediction(7, weights(() => true), answer(4, 1, 17, 7), 'found').allCorrect, true);
assert.equal(model.gradePrediction(7, weights(() => true), answer(7, 1, 3, 1), 'missing').allCorrect, true);
assert.equal(model.gradePrediction(7, weights(() => true), answer(0, 1, 0, 1), 'unknown').code, 'group-kind');
for (const size of [-1, 9, 1.5, NaN, Infinity, '7', null, undefined, true]) assert.equal(model.inspect(size, [1]).code, 'size');
for (const list of [null, {}, new Uint8Array(3), [], [1], [1, 1, 1, 1]]) assert.equal(model.inspect(1, list).code, 'weights-shape');
for (const value of [-1, 101, 0.5, NaN, Infinity, '1', null, undefined, true]) assert.equal(model.inspect(1, [1, value, 1]).code, 'weight');
assert.equal(model.inspect(1, [1, , 1]).code, 'weight');
assert.equal(model.inspect(1, [0, 0, 0]).code, 'zero-mass');
const zero = model.inspect(-0, [1]); assert.equal(Object.is(zero.size, -0), false);
const signed = model.inspect(1, [-0, 1, -0]); assert.deepEqual(signed.weights, [0, 1, 0]); fraction(signed.rows[0].probability, 0, 1);
for (const raw of [null, [], {}, {numerator: '', denominator: '1'}, {numerator: '0', denominator: '0'},
  {numerator: '1e3', denominator: '1'}, {numerator: '-1', denominator: '1'}, {numerator: '01', denominator: '1'},
  {numerator: '1000001', denominator: '1'}, {numerator: 1, denominator: 1}]) assert.equal(model.parseFraction(raw), null);
assert.deepEqual(model.parseFraction({numerator: ' 84 ', denominator: ' 15 '}), {numerator: 28, denominator: 5});
assert.equal(model.gradePrediction(1, [1, 1, 1], null).code, 'answer-shape');
assert.equal(model.gradePrediction(1, [1, 1, 1], {linear: {numerator: '', denominator: '1'}, binary: {numerator: '1', denominator: '1'}}).code, 'fraction-format');
const frozenAnswers = Object.freeze({linear: Object.freeze({numerator: '56', denominator: '10'}), binary: Object.freeze({numerator: '82', denominator: '30'})});
assert.equal(model.gradePrediction(7, Object.freeze(weights(() => true)), frozenAnswers).allCorrect, true);
assert.throws(() => { uniform.groups.all.expected.linear.numerator = 0; }, TypeError);
assert.throws(() => { uniform.rows[0].weight = 100; }, TypeError);
assert.equal(model.gradePrediction(7, weights(() => true), answer(0, 1, 0, 1)).allCorrect, false, 'mutating a prior result cannot forge later confirmation');

const source = fs.readFileSync(path.join(__dirname, '../computer/uni/assets/search-average-model.js'), 'utf8');
const baseSource = fs.readFileSync(path.join(__dirname, '../computer/uni/assets/search-cost-model.js'), 'utf8');
const context = {}; vm.createContext(context); vm.runInContext(baseSource, context); vm.runInContext(source, context);
assert.equal(context.SearchAverageModel.available, true);
assert.equal(JSON.stringify(context.SearchAverageModel.inspect(7, weights(() => true))), JSON.stringify(uniform));
for (const base of [undefined, {}, {inspect: () => null}, {inspect: () => ({present: false, linear: {visits: -1}, binary: {visits: Infinity}})}]) {
  const sandbox = {SearchCostModel: base}; vm.createContext(sandbox); vm.runInContext(source, sandbox);
  const result = sandbox.SearchAverageModel.inspect(1, [1, 1, 1]);
  assert.equal(result.valid, false); assert.match(result.code, /^dependency-/);
}
console.log(`Search average preparation: ${validDistributions} independent weighted distributions, ${checkedRows} event rows, ${checkedGroups} all/found/missing groups; exact rational means, zero-mass/empty support, full-domain versus support bounds, canonical rescaling, immutable inputs/results, independent decision-tree costs, grading and browser/fault exports passed. Not a visible lesson, runtime benchmark, curriculum coverage or attainment claim.`);
