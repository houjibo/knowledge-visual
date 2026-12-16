const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {checkPoints, checkTrends} = require('../math/middle/assets/inverse-plot-model.js');

function rowsFor(k, leftX = [-6, -3, -1], rightX = [1, 3, 6]) {
  return [
    ...leftX.map((x, index) => ({
      branch: 'left', x: String(x), y: (k / x).toFixed(2),
      xField: 'plot-left-x-' + (index + 1), yField: 'plot-left-y-' + (index + 1),
    })),
    ...rightX.map((x, index) => ({
      branch: 'right', x: String(x), y: (k / x).toFixed(2),
      xField: 'plot-right-x-' + (index + 1), yField: 'plot-right-y-' + (index + 1),
    })),
  ];
}

for (const k of [6, -6]) {
  const rows = rowsFor(k, [-4.5, -2, -6], [2, 5.5, 1]);
  const result = checkPoints(k, rows);
  assert.equal(result.ok, true, 'accept valid points for k=' + k);
  assert.equal(result.points.length, 6);
  assert.equal(result.points[0].branch, 'left');
  assert.equal(result.points[0].x, -4.5);
  assert.equal(result.points[0].y, k / -4.5);
  assert.equal(checkTrends(result.points, {
    left: k > 0 ? 'decreasing' : 'increasing',
    right: k > 0 ? 'decreasing' : 'increasing',
    leftField: 'plot-left-trend',
    rightField: 'plot-right-trend',
  }).ok, true, 'accept correct per-branch trend for k=' + k);
}

{
  const rows = rowsFor(6, [-3.2, -2, -1], [3.2, 2, 1]);
  assert.equal(rows[0].y, '-1.88', 'rounding boundary is shown to two decimal places');
  assert.equal(checkPoints(6, rows).ok, true, 'accept rounded values on a half-cent boundary');
  rows[0].y = '-1.87';
  const result = checkPoints(6, rows);
  assert.equal(result.reason, 'incorrect');
  assert.equal(result.field, 'plot-left-y-1');
}

{
  const input = rowsFor(6);
  const before = structuredClone(input);
  checkPoints(6, input);
  assert.deepEqual(input, before, 'model does not mutate learner entries');
}

for (const [mutate, reason, field] of [
  [rows => { rows[0].x = ''; }, 'empty', 'plot-left-x-1'],
  [rows => { rows[0].x = 'Infinity'; }, 'format', 'plot-left-x-1'],
  [rows => { rows[0].x = '0'; }, 'range', 'plot-left-x-1'],
  [rows => { rows[0].x = '-7'; }, 'range', 'plot-left-x-1'],
  [rows => { rows[0].x = '-1'; rows[0].y = '-6.00'; }, 'duplicate', 'plot-left-x-3'],
  [rows => { rows[2].x = '1'; }, 'range', 'plot-left-x-3'],
  [rows => { rows[0].y = ''; }, 'empty', 'plot-left-y-1'],
  [rows => { rows[0].y = '1'; }, 'incorrect', 'plot-left-y-1'],
  [rows => { rows[0].y = '1.333'; }, 'format', 'plot-left-y-1'],
  [rows => { rows.pop(); }, 'count', 'plot-right-y-3'],
]) {
  const rows = rowsFor(6);
  mutate(rows);
  const result = checkPoints(6, rows);
  assert.equal(result.ok, false);
  assert.equal(result.reason, reason);
  assert.equal(result.field, field);
}

assert.equal(checkPoints(0, rowsFor(6)).reason, 'coefficient');
assert.equal(checkPoints(7, rowsFor(6)).reason, 'coefficient');

{
  const points = checkPoints(6, rowsFor(6)).points;
  for (const [answers, reason, field] of [
    [{left: 'decreasing', right: ''}, 'empty', 'plot-right-trend'],
    [{left: 'increasing', right: 'decreasing'}, 'incorrect', 'plot-left-trend'],
    [{left: 'decreasing', right: 'increasing'}, 'incorrect', 'plot-right-trend'],
    [{left: 'sideways', right: 'decreasing'}, 'format', 'plot-left-trend'],
  ]) {
    const result = checkTrends(points, {...answers, leftField: 'plot-left-trend', rightField: 'plot-right-trend'});
    assert.equal(result.ok, false);
    assert.equal(result.reason, reason);
    assert.equal(result.field, field);
  }
}

assert.equal(checkTrends([], {left: 'decreasing', right: 'decreasing'}).reason, 'points');

const repositoryRoot = resolve(__dirname, '..');
const materialsPath = 'docs/assessments/middle-inverse-function-self-plotting-materials-2026-12-14.json';
const materials = JSON.parse(readFileSync(resolve(repositoryRoot, materialsPath), 'utf8'));
function sha256(path) {
  return createHash('sha256').update(readFileSync(resolve(repositoryRoot, path))).digest('hex');
}
assert.equal(materials.curriculum_item_id, 'CE25-MATH-L4-FUN-INV-02');
assert.equal(materials.status, 'partial');
assert.equal(materials.student_attainment, null);
// Preserve the dated page fingerprint after removing the marked later activity.
const {previousPage} = require('../scripts/inverse_branch_proof_history.cjs');
const priorPage = previousPage(readFileSync(resolve(repositoryRoot, materials.implementation.page.path)));
assert.equal(createHash('sha256').update(priorPage).digest('hex'), materials.implementation.page.sha256);
assert.equal(sha256(materials.implementation.model.path), materials.implementation.model.sha256);
for (const screenshot of materials.verification.visual_review) {
  const path = resolve(repositoryRoot, 'docs/assessments', screenshot.path);
  const actual = createHash('sha256').update(readFileSync(path)).digest('hex');
  assert.equal(actual, screenshot.sha256, 'screenshot evidence fingerprint: ' + screenshot.path);
}

console.log('OK inverse function self-plot point validation and branch trends');
