'use strict';
const assert = require('node:assert/strict');
const model = require('../math/uni/assets/limit-quiz-model');
// Independently checked using basic limits, one-sided signs, and derivatives.
const key = [1, 2, 1, 1, 0, 1, 0, 2];
assert.deepEqual(model.questions.map(q => q.ans), key);
assert.equal(model.requiredCorrect, 5);
let cases = 0;

for (let mask = 0; mask < 256; mask++) {
  let state = model.create();
  for (let i = 0; i < 8; i++) {
    state = model.goTo(state, i);
    state = model.answer(state, mask & (1 << i) ? key[i] : (key[i] + 1) % 4);
  }
  const expected = mask.toString(2).replaceAll('0', '').length;
  assert.deepEqual(model.summarize(state), {total: 8, currentCorrect: expected, firstAnswered: 8,
    firstCorrect: expected, corrected: 0, canRecord: expected >= 5});
  cases++;
}

for (let i = 0; i < 8; i++) for (let first = 0; first < 4; first++) for (let current = 0; current < 4; current++) {
  let state = model.goTo(model.create(), i);
  state = model.answer(state, first);
  const snapshot = state, firstRecord = state.rows[i].first;
  state = model.answer(state, current);
  assert.equal(state.rows[i].first, firstRecord);
  assert.equal(state.rows[i].first.choice, first);
  const stats = model.summarize(state);
  assert.equal(stats.firstAnswered, 1);
  assert.equal(stats.firstCorrect, Number(first === key[i]));
  assert.equal(stats.currentCorrect, Number(current === key[i]));
  assert.equal(stats.corrected, Number(first !== key[i] && current === key[i]));
  assert.equal(stats.canRecord, false);
  state = model.clear(state);
  assert.equal(model.summarize(state).currentCorrect, 0);
  assert.equal(state.rows[i].first, firstRecord);
  assert.equal(state.rows[i].explanationSeen, true);
  assert.equal(snapshot.rows[i].current, first);
  assert.equal(Object.isFrozen(firstRecord), true);
  cases++;
}

let state = model.create();
for (let i = 0; i < 100; i++) state = model.answer(state, key[0]);
assert.deepEqual(model.summarize(state), {total: 8, currentCorrect: 1, firstAnswered: 1,
  firstCorrect: 1, corrected: 0, canRecord: false});
const beforeInvalid = state;
for (const value of [-1, 4, 1.5, NaN, Infinity, '1', null, undefined, false, {}, []]) {
  assert.throws(() => model.answer(state, value), /选项无效/);
  assert.equal(state, beforeInvalid);
}
for (const value of [-1, 8, 1.5, NaN, Infinity, '1', null, undefined, false, {}, []]) {
  assert.throws(() => model.goTo(state, value), /题号无效/);
}
assert.throws(() => model.answer({...state}, 1), /当前状态/);
const stale = state;
state = model.goTo(state, 1);
assert.throws(() => model.answer(stale, 1), /当前状态/);
assert.equal(model.summarize(stale).currentCorrect, 1);
assert.equal(Object.isFrozen(state), true);
assert.equal(Object.isFrozen(state.rows), true);
assert.throws(() => { state.rows[0].first.choice = 0; }, TypeError);
assert.throws(() => { model.questions[0].ans = 0; }, TypeError);
const fresh = model.create();
assert.equal(model.summarize(fresh).firstAnswered, 0);
assert.equal(model.summarize(fresh).currentCorrect, 0);
console.log(`Limit quiz: ${cases} independent choice/mask cases, repeated first answer, immutable first records, clearing, invalid/stale/forged state and fresh-session checks passed`);
