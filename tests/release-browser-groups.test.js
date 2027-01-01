'use strict';

const assert = require('node:assert/strict');
const {argumentsFor} = require('../scripts/run-release-browser-checks');
const groups = require('../scripts/release-browser-groups.json');
assert.equal(groups.length, 11);
for (const group of groups) assert.equal(argumentsFor(group)[0], 'test');
assert.equal(groups[0].project, 'desktop');
assert.equal(groups[0].workers, 2);
assert.ok(groups[0].files.includes('tests/browser/university-search-average-disclosure.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/cross-subject-interactive-entry.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/middle-online-collaboration.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/simulation-world-line-shaft-workshop.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round2.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round3.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round4.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round5.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round6.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round7.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round8.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round9.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/responsive-canvas-layout-round10.spec.js'));
assert.equal(groups[1].project, undefined);
assert.ok(groups[2].grep && groups[3].grep);
assert.throws(() => argumentsFor({files: ['../outside.spec.js']}));
assert.throws(() => argumentsFor({files: [groups[0].files[0], groups[0].files[0]]}));
assert.throws(() => argumentsFor({files: [groups[0].files[0]], workers: 0}));
assert.throws(() => argumentsFor({files: [groups[0].files[0]], grep: ''}));
console.log('Release browser groups checked.');
assert.ok(groups[0].files.includes('tests/browser/task-first-function-exploration-round11.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/task-first-mechanics-exploration-round12.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/university-eigenvalues-interactive-controls.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/university-group-theory-task-first-controls.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/high-gcd-progressive-disclosure.spec.js'));
assert.deepEqual(groups[4], {
  files: ['tests/browser/high-gcd-progressive-disclosure.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[5], {
  files: ['tests/browser/middle-online-learning-modes.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[6], {
  files: ['tests/browser/high-probability-laws.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[7], {
  files: ['tests/browser/middle-ai-smart-society-system.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[8], {
  files: ['tests/browser/high-ai-train-test-progressive-disclosure.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[9], {
  files: ['tests/browser/primary-condition-robot-progressive-guidance.spec.js'],
  project: 'mobile',
  workers: 2
});

assert.deepEqual(groups[10], {
  files: ['tests/browser/simulation-world-warehouse-sort-progressive-challenge.spec.js'],
  project: 'mobile',
  workers: 2
});
