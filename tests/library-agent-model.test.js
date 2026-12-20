'use strict';
const assert = require('node:assert/strict');
const model = require('../ai/middle/assets/library-agent-model.js');
const expectedStates = ['clarify','available','borrowed','unknown','available','borrowed'];
const correct = ['ask-title','report-available','suggest-reservation','ask-librarian'];
let checks = 0;
for (const a of model.actions) for (const b of model.actions)
for (const c of model.actions) for (const d of model.actions) {
  const choices = [a.id,b.id,c.id,d.id];
  const policy = Object.fromEntries(model.states.map((state,i) => [state.id,choices[i]]));
  const result = model.evaluate(policy);
  const expectedSuccess = expectedStates.filter(state => {
    const index = model.states.findIndex(item => item.id === state);
    return choices[index] === correct[index];
  }).length;
  assert.equal(result.successes, expectedSuccess);
  assert.deepEqual(result.results.map(item => item.state), expectedStates);
  assert.ok(Object.isFrozen(result.results[0]));
  checks++;
}
assert.throws(() => model.runEpisode('missing-id', {}), RangeError);
assert.throws(() => model.evaluate({clarify:'bad'}), RangeError);
assert.ok(Object.isFrozen(model.catalog[0]));
console.log('Library agent:', checks, 'policies and', checks * model.episodes.length, 'episodes checked.');
