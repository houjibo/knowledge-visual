const assert = require('node:assert/strict');
const model = require('../math/high/assets/exponential-rate-model.js');

const answers = {
  ideal: {kind: 'exponential', initial: '80', change: '1.5', domain: 'real', reason: 'ratio', prediction: '97.98'},
  rounds: {kind: 'exponential', initial: '160', change: '0.5', domain: 'integer', reason: 'ratio', prediction: '10'},
  additive: {kind: 'linear', initial: '60', change: '30', domain: 'integer', reason: 'difference', prediction: '180'}
};

for (const id of Object.keys(answers)) {
  assert.equal(model.check(id, answers[id]).status, 'correct', id);
  assert.equal(model.getScenario(id).values.length, 4);
}
assert.ok(Math.abs(model.expected(model.getScenario('ideal')) - 80 * Math.sqrt(1.5)) < 1e-10);
assert.equal(model.expected(model.getScenario('rounds')), 10);
assert.equal(model.expected(model.getScenario('additive')), 180);

for (const id of Object.keys(answers)) {
  const caseAnswer = answers[id];
  assert.equal(model.check(id, {...caseAnswer, prediction: ''}).status, 'incomplete');
  assert.equal(model.check(id, {...caseAnswer, initial: 'Infinity'}).status, 'invalid');
  assert.equal(model.check(id, {...caseAnswer, change: '1e999'}).status, 'invalid');
  assert.ok(model.check(id, {...caseAnswer, domain: id === 'ideal' ? 'integer' : 'real'}).wrong.includes('时间取值'));
}
assert.ok(model.check('additive', {...answers.additive, kind: 'exponential', change: '1.5', reason: 'ratio'}).wrong.includes('模型类别'));
assert.match(model.check('additive', {...answers.additive, kind: 'exponential'}).feedback, /比值依次为/);
assert.match(model.check('ideal', {...answers.ideal, prediction: '100'}).feedback, /额外假设/);
assert.match(model.check('rounds', {...answers.rounds, prediction: '5'}).feedback, /半轮没有实际结算值/);
assert.equal(model.check('unknown', answers.ideal).status, 'invalid');

const edge = model.tolerance.prediction;
assert.equal(model.check('rounds', {...answers.rounds, prediction: String(10 + edge)}).status, 'correct');
assert.equal(model.check('rounds', {...answers.rounds, prediction: String(10 + edge + 0.001)}).status, 'wrong');
assert.equal(model.check('rounds', {...answers.rounds, change: '0.501'}).status, 'correct');
assert.equal(model.check('rounds', {...answers.rounds, change: '0.5011'}).status, 'wrong');

console.log('OK: exponential rate modeling scenarios and boundaries');
