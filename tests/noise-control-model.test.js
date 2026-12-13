'use strict';
const assert = require('node:assert/strict');
const m = require('../physics/middle/assets/noise-control-model');
const oracle = {
  machine: {effect: 'interference', measure: 'maintenance', stage: 'source', evidence: 'bounded'},
  barrier: {effect: 'interference', measure: 'barrier', stage: 'path', evidence: 'bounded'},
  protection: {effect: 'hearing', measure: 'protectors', stage: 'receiver', evidence: 'bounded'}
};
const domains = {effect: ['interference', 'hearing', 'frequency-only'], measure: ['maintenance', 'barrier', 'protectors', 'mask'], stage: ['source', 'path', 'receiver'], evidence: ['bounded', 'silent', 'always-safe', 'survey-done']};
function selections(empty, visit) {
  for (const effect of [...(empty ? [''] : []), ...domains.effect])
    for (const measure of [...(empty ? [''] : []), ...domains.measure])
      for (const stage of [...(empty ? [''] : []), ...domains.stage])
        for (const evidence of [...(empty ? [''] : []), ...domains.evidence]) visit({effect, measure, stage, evidence});
}
let complete = 0, partial = 0, qualified = 0;
for (const id of Object.keys(oracle)) selections(true, selection => {
  const copy = {...selection}, result = m.evaluate(id, selection);
  const full = Object.values(selection).every(Boolean), right = Object.keys(domains).every(k => selection[k] === oracle[id][k]);
  assert.equal(result.complete, full); assert.equal(result.qualified, full && right);
  for (const k of Object.keys(domains)) assert.equal(result.matches[k], selection[k] === oracle[id][k]);
  assert.deepEqual(selection, copy); assert.notEqual(result.selection, selection); assert.ok(Object.isFrozen(result.selection));
  if (full) { complete++; if (right) qualified++; } else partial++;
});
assert.equal(complete, 432); assert.equal(partial, 768); assert.equal(qualified, 3);
let state = m.newRound();
const empty = state;
assert.equal(m.submit(state), state);
state = m.check(state, 'machine'); assert.equal(state.entries.machine.first, null);
function choose(s, id, selection) { for (const [k, v] of Object.entries(selection)) s = m.edit(s, id, k, v); return s; }
state = choose(state, 'machine', {...oracle.machine, stage: 'path'}); state = m.check(state, 'machine');
const first = state.entries.machine.first; assert.equal(first.qualified, false); assert.equal(first.selection.stage, 'path');
state = m.edit(state, 'machine', 'stage', 'source'); assert.equal(state.entries.machine.current, null); assert.equal(state.entries.machine.first, first);
assert.equal(m.canSubmit(state), false); state = m.check(state, 'machine'); assert.ok(state.entries.machine.current.qualified); assert.equal(state.entries.machine.first, first);
assert.equal(m.check(state, 'machine'), state);
for (const id of ['barrier', 'protection']) { state = choose(state, id, oracle[id]); state = m.check(state, id); }
assert.ok(m.canSubmit(state)); assert.equal(state.history.length, 0);
state = m.submit(state); assert.equal(state.history.length, 1); assert.equal(m.submit(state), state); assert.equal(m.canSubmit(state), false);
const history = JSON.stringify(state.history), submission = state.history[0];
state = m.edit(state, 'machine', 'evidence', 'silent'); assert.equal(state.entries.machine.current, null); assert.equal(m.canSubmit(state), false); assert.equal(JSON.stringify(state.history), history);
state = m.check(state, 'machine'); assert.equal(state.entries.machine.current.qualified, false); assert.equal(m.submit(state), state);
state = m.edit(state, 'machine', 'evidence', 'bounded'); assert.equal(m.canSubmit(state), false); state = m.check(state, 'machine'); assert.ok(m.canSubmit(state));
state = m.submit(state); assert.equal(state.history.length, 2); assert.equal(state.history[0], submission);
const next = m.newRound(state); assert.equal(next.round, 2); assert.equal(next.history.length, 2); assert.equal(next.entries.machine.first, null); assert.equal(m.canSubmit(next), false);
assert.ok(Object.isFrozen(next) && Object.isFrozen(next.entries.machine)); assert.equal(empty.entries.machine.first, null);
assert.throws(() => { next.entries.machine.selection.stage = 'source'; }, TypeError);
for (const value of [null, [], 2, {}, {...oracle.machine, extra: 1}]) assert.throws(() => m.evaluate('machine', value), TypeError);
for (const field of Object.keys(domains)) assert.throws(() => m.evaluate('machine', {...oracle.machine, [field]: 'unexpected'}), RangeError);
assert.throws(() => m.evaluate('unknown', oracle.machine), RangeError);
assert.throws(() => m.edit(next, 'machine', 'other', 'source'), RangeError);
assert.throws(() => m.edit(next, 'machine', 'stage', 'other'), RangeError);
console.log('Noise control: 432 complete and 768 partial independent combinations; first/correction, edit invalidation, explicit and duplicate submission, immutable history and separate rounds passed. No field-effect or attainment claim.');
