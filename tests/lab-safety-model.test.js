const assert = require('node:assert/strict');
const {scenarios, check} = require('../chemistry/high/assets/lab-safety-model');

assert.equal(scenarios.length, 3);
assert.ok(Object.isFrozen(scenarios) && scenarios.every(Object.isFrozen));

const expected = {
  'unfamiliar-label': 'pause-and-ask',
  'uncertain-waste': 'pause-and-classify',
  'unknown-spill': 'warn-and-report',
};

for (const scenario of scenarios) {
  assert.equal(scenario.correctChoice, expected[scenario.id]);
  assert.equal(scenario.choices.filter(choice => choice.id === scenario.correctChoice).length, 1);
  assert.ok(scenario.prompt.length > 0);
  assert.ok(scenario.feedback.length > 0);
  for (const choice of scenario.choices) {
    const result = check(scenario.id, choice.id);
    assert.equal(result.correct, choice.id === scenario.correctChoice, `${scenario.id}/${choice.id}`);
    assert.equal(result.feedback, scenario.feedback);
  }
}

assert.deepEqual(check('missing-scenario', 'pause-and-ask'), {
  correct: false,
  error: 'unknown-choice',
  feedback: '未识别的情境或选项，请重新选择本题中的方案。',
});
assert.deepEqual(check('unfamiliar-label', 'missing-choice'), {
  correct: false,
  error: 'unknown-choice',
  feedback: '未识别的情境或选项，请重新选择本题中的方案。',
});
assert.match(scenarios[0].feedback, /不能凭经验猜测/);
assert.match(scenarios[1].feedback, /不能假定可排入水槽/);
assert.match(scenarios[2].feedback, /不能由学生自行清理/);

console.log('3 safety scenarios, all choices, unknown inputs and immutable case data passed.');
