'use strict';

const assert = require('node:assert/strict');
const {tasks, checkDraft} = require('../computer/primary/assets/safe-sharing-model.js');

assert.equal(tasks.length, 2);
let checked = 0;
for (const [index, task] of tasks.entries()) {
  for (const audience of ['', 'classroom', 'family', 'public']) {
    for (let bits = 0; bits < 64; bits++) {
      const draft = Object.fromEntries(['own', 'friend', 'private', 'unapproved', 'asked', 'credit']
        .map((key, bit) => [key, Boolean(bits & (1 << bit))]));
      draft.audience = audience;
      const selected = ['own', 'friend', 'private', 'unapproved'].filter(key => draft[key]);
      const correct = draft.asked && (index === 0
        ? audience === 'classroom' && selected.join(',') === 'own,friend' && draft.credit
        : audience === 'family' && selected.join(',') === 'own');
      const feedback = checkDraft(task, Object.freeze(draft));
      assert.equal(feedback.length === 0, correct, JSON.stringify({index, draft, feedback}));
      assert.equal(new Set(feedback).size, feedback.length);
      if (draft.private) assert.ok(feedback.some(message => message.includes('私人信息')));
      if (draft.unapproved) assert.ok(feedback.some(message => message.includes(task.unapproved)));
      if (draft.asked && draft.friend && audience === 'family') {
        assert.ok(feedback.some(message => message.includes('只同意本班看')));
      }
      checked++;
    }
  }
}
assert.equal(checked, 512);
console.log('Safe sharing: 512 combinations of cards, recipients, permission and credit checked.');
