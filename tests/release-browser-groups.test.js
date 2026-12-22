'use strict';

const assert = require('node:assert/strict');
const {argumentsFor} = require('../scripts/run-release-browser-checks');
const groups = require('../scripts/release-browser-groups.json');
assert.equal(groups.length, 4);
for (const group of groups) assert.equal(argumentsFor(group)[0], 'test');
assert.equal(groups[0].project, 'desktop');
assert.equal(groups[0].workers, 2);
assert.ok(groups[0].files.includes('tests/browser/university-search-average-disclosure.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/cross-subject-interactive-entry.spec.js'));
assert.ok(groups[0].files.includes('tests/browser/simulation-world-line-shaft-workshop.spec.js'));
assert.equal(groups[1].project, undefined);
assert.ok(groups[2].grep && groups[3].grep);
assert.throws(() => argumentsFor({files: ['../outside.spec.js']}));
assert.throws(() => argumentsFor({files: [groups[0].files[0], groups[0].files[0]]}));
assert.throws(() => argumentsFor({files: [groups[0].files[0]], workers: 0}));
assert.throws(() => argumentsFor({files: [groups[0].files[0]], grep: ''}));
console.log('Release browser groups checked.');
