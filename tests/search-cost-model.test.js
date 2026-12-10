'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require('../computer/uni/assets/search-cost-model.js');

// A separate decision-tree construction assigns depths to stored keys and to
// absent gaps; it never executes the model's iterative search transitions.
function depthOracle(size) {
  const keys = [], gaps = [];
  function build(first, last, depth) {
    if (first > last) { gaps[first] = depth; return; }
    const middle = first + Math.floor((last - first) / 2);
    keys[middle] = depth + 1;
    build(first, middle - 1, depth + 1);
    build(middle + 1, last, depth + 1);
  }
  build(0, size - 1, 0);
  return {keys, gaps};
}
function deepFreeze(value) {
  if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
  return value;
}
let inputs = 0, binaryRows = 0, linearRows = 0, summaries = 0;
for (let size = 0; size <= 256; size++) {
  const oracle = depthOracle(size), expectedCases = [];
  for (let target = 1; target <= 2 * size + 1; target++) {
    const present = target % 2 === 0;
    const expectedLinear = present ? target / 2 : size;
    const expectedBinary = present ? oracle.keys[target / 2 - 1] : oracle.gaps[(target - 1) / 2];
    const result = deepFreeze(model.inspect(size, target));
    assert.equal(result.present, present);
    assert.equal(result.linear.visits, expectedLinear);
    assert.equal(result.binary.visits, expectedBinary);
    assert.equal(result.fewer, expectedLinear < expectedBinary ? 'linear' : expectedLinear > expectedBinary ? 'binary' : 'tie');
    const foundPosition = present ? target / 2 : null;
    for (const algorithm of ['linear', 'binary']) {
      const trace = result[algorithm];
      assert.equal(trace.foundPosition, foundPosition);
      assert.equal(trace.rows.length, trace.visits);
      let candidates = Array.from({length: size}, (_, i) => i + 1);
      const used = new Set();
      for (const [i, row] of trace.rows.entries()) {
        assert.equal(row.visit, i + 1);
        assert.ok(candidates.includes(row.position));
        assert.ok(!used.has(row.position)); used.add(row.position);
        assert.deepEqual(row.before, {first: candidates[0], last: candidates.at(-1), count: candidates.length});
        assert.equal(row.position, algorithm === 'linear' ? candidates[0] : candidates[Math.floor((candidates.length - 1) / 2)]);
        assert.equal(row.value, 2 * row.position);
        assert.equal(row.relation, target === row.value ? 'equal' : target < row.value ? 'less' : 'greater');
        if (target === row.value) candidates = [];
        else candidates = candidates.filter(p => algorithm === 'linear' ? p > row.position : target < row.value ? p < row.position : p > row.position);
        assert.deepEqual(row.after, candidates.length ? {first: candidates[0], last: candidates.at(-1), count: candidates.length} : null);
      }
      assert.equal(candidates.length, 0);
    }
    expectedCases.push({target, present, linear: expectedLinear, binary: expectedBinary});
    assert.equal(model.gradePrediction(size, target, {linear: String(expectedLinear), binary: String(expectedBinary)}).allCorrect, true);
    assert.equal(model.gradePrediction(size, target, {linear: String((expectedLinear + 1) % 257), binary: String(expectedBinary)}).allCorrect, false);
    binaryRows += expectedBinary; linearRows += expectedLinear; inputs++;
  }
  for (const kind of ['all', 'found', 'missing']) {
    const expected = expectedCases.filter(row => kind === 'all' || row.present === (kind === 'found'));
    const summary = model.summarize(size, kind);
    assert.deepEqual(summary.cases, expected);
    assert.equal(summary.caseCount, expected.length);
    for (const algorithm of ['linear', 'binary']) {
      for (const extreme of ['best', 'worst']) {
        const value = summary.extremes[algorithm][extreme];
        if (!expected.length) { assert.equal(value, null); continue; }
        const count = (extreme === 'best' ? Math.min : Math.max)(...expected.map(row => row[algorithm]));
        assert.deepEqual(value, {visits: count, targets: expected.filter(row => row[algorithm] === count).map(row => row.target)});
        assert.ok(value.targets.length > 0);
      }
    }
    summaries++;
  }
  const exact = size === 0 ? 0 : Math.floor(Math.log2(size)) + 1;
  assert.deepEqual(model.worstCounts(size), {linear: size, binary: exact});
  assert.equal(Math.max(...oracle.gaps), exact);
  if (size > 0) {
    assert.equal(Math.max(...oracle.keys), exact);
    assert.equal(Math.min(...oracle.keys), 1);
    assert.equal(Math.min(...oracle.gaps), Math.floor(Math.log2(size + 1)));
  }
}
assert.equal(inputs, 66049);
assert.equal(summaries, 771);
assert.equal(model.inspect(7, 2).fewer, 'linear');
assert.equal(model.inspect(7, 8).fewer, 'binary');
assert.equal(model.inspect(2, 2).fewer, 'tie');
assert.equal(model.worstCounts(1).binary, 1); // log2(1)=0 is not the visit count.
assert.equal(model.worstCounts(7).binary, 3);
assert.equal(model.worstCounts(8).binary, 4);
for (const size of [-1, 257, 1.5, NaN, Infinity, '7', null, undefined]) {
  assert.throws(() => model.inspect(size, 1), RangeError);
  assert.throws(() => model.summarize(size), RangeError);
  assert.throws(() => model.worstCounts(size), RangeError);
}
for (const target of [0, 16, 1.5, NaN, Infinity, '1', null, undefined]) assert.throws(() => model.inspect(7, target), RangeError);
assert.throws(() => model.trace(7, 1, 'guess'), RangeError);
assert.throws(() => model.summarize(7, 'average'), RangeError);
for (const raw of ['', ' ', '-1', '1.0', '1e0', '0x1', '01', '257', '9007199254740993', 1, null, undefined]) {
  assert.equal(model.parseCount(raw), null);
  assert.equal(model.gradePrediction(7, 1, {linear: raw, binary: '3'}).valid, false);
}
assert.equal(model.parseCount(' 0 '), 0);
assert.equal(model.parseCount('256'), 256);
for (const answers of [null, [], '']) assert.equal(model.gradePrediction(7, 1, answers).valid, false);
const answers = deepFreeze({linear: '1', binary: '3'});
assert.equal(model.gradePrediction(7, 2, answers).allCorrect, true);
const altered = model.summarize(7); altered.cases[0].binary = 999; altered.extremes.binary.best.targets.push(999);
assert.notEqual(model.summarize(7).cases[0].binary, 999);
assert.ok(!model.summarize(7).extremes.binary.best.targets.includes(999));
const changed = model.inspect(7, 2); changed.linear.rows[0].before.first = 999;
assert.equal(model.inspect(7, 2).linear.rows[0].before.first, 1);
const sandbox = {}; vm.runInNewContext(fs.readFileSync(require.resolve('../computer/uni/assets/search-cost-model.js'), 'utf8'), sandbox);
assert.equal(sandbox.SearchCostModel.inspect(7, 2).linear.visits, 1);
console.log(`Search cost: ${inputs} independent decision-tree/position cases, ${summaries} success/missing/all summaries, ${linearRows} linear and ${binaryRows} binary trace rows; exact integer bounds/witnesses, all target-order representatives, empty/singleton/power boundaries, rejection, frozen-input/output-isolation and browser export passed. No average-distribution/runtime/attainment claim.`);
