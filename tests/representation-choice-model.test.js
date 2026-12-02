const assert = require('node:assert/strict');
const model = require('../math/high/assets/representation-choice-model');

assert.equal(model.cases.length, 3);
assert.equal(model.valueAt('measure', 3), 13.6);
assert.equal(model.valueAt('measure', 2.5), null, 'sample points do not define interpolation');
assert.equal(model.valueAt('tank', 2), 4);
assert.equal(model.valueAt('tank', 2.5), 4.5);
assert.equal(model.valueAt('tank', 4.1), null);
assert.equal(model.valueAt('rental', 2.5), 9.5);
assert.equal(model.valueAt('rental', -0.1), null);
assert.equal(model.valueAt('rental', 5.1), null);
assert.deepEqual(model.tableFor('tank').map(row => row.output), [0, 2, 4, 5, 6]);
assert.deepEqual(model.tableFor('rental').map(row => row.output), [2, 5, 8, 11, 14, 17]);

for (const item of model.cases) {
  const correct = model.check(item.id, {representation: item.representation, reason: item.reason, value: String(item.answer)});
  assert.equal(correct.status, 'correct', item.id);
  assert.equal(correct.table.length, item.samples.length);
  assert.equal(model.check(item.id, {representation: '', reason: '', value: ''}).status, 'incomplete');
  assert.equal(model.check(item.id, {representation: item.representation, reason: item.reason, value: '1e9'}).status, 'invalid');
  const wrong = model.check(item.id, {representation: 'formula', reason: 'calculate', value: '0'});
  assert.equal(wrong.status, 'wrong');
  assert.ok(wrong.wrong.includes('数值判断'));
}
assert.throws(() => model.getCase('unknown'), RangeError);
console.log('representation choice model: scenarios, domains, answers and feedback passed');
