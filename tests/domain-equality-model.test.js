const assert = require('node:assert/strict');
const model = require('../math/high/assets/domain-equality-model');

for (const a of model.parameters) for (const b of model.parameters) {
  const radical = model.domainInfo('radical', a, b);
  const reciprocal = model.domainInfo('reciprocal', a, b);
  const combined = model.domainInfo('combined', a, b);
  assert.equal(model.domainCheck('radical', a, b, 'ge', false).status, 'correct');
  assert.equal(model.domainCheck('reciprocal', a, b, 'all', true).status, 'correct');
  assert.equal(model.domainCheck('combined', a, b, 'ge', true).status, 'correct');
  assert.equal(radical.aIncluded, true);
  assert.equal(reciprocal.bIncluded, false);
  assert.equal(combined.bIncluded, false);
  if (b < a) {
    assert.equal(model.domainCheck('combined', a, b, 'ge', false).status, 'correct');
    assert.equal(combined.domainText, `x≥${a}`);
  } else if (b === a) {
    assert.equal(model.domainCheck('combined', a, b, 'gt', false).status, 'correct');
    assert.equal(combined.domainText, `x>${a}`);
    assert.equal(combined.segments[0].fromClosed, false);
  } else {
    assert.equal(model.domainCheck('combined', a, b, 'ge', false).status, 'wrong');
    assert.equal(combined.segments[0].fromClosed, true);
    assert.equal(combined.segments[1].fromClosed, false);
  }
}
assert.equal(model.domainCheck('combined', 1, 2, '', false).status, 'incomplete');
assert.equal(model.domainCheck('combined', 1, 2, 'gt', true).witness, 1);
assert.equal(model.domainCheck('combined', 1, 2, 'ge', false).witness, 2);
assert.equal(model.domainAllows('combined', 1, 2, 1), true);
assert.equal(model.domainAllows('combined', 1, 2, 2), false);
assert.throws(() => model.domainInfo('combined', 1.5, 2), RangeError);
assert.throws(() => model.domainInfo('unknown', 1, 2), RangeError);

for (const a of model.parameters) {
  const same = model.equalityInfo(a, 'same');
  const hole = model.equalityInfo(a, 'hole');
  const rule = model.equalityInfo(a, 'rule');
  assert.equal(same.same, true);
  assert.equal(hole.same, false);
  assert.equal(rule.same, false);
  assert.deepEqual(same.table.map(row => row.f), [2 * a - 1, null, 2 * a + 1]);
  assert.deepEqual(hole.table.map(row => row.g), [2 * a - 1, 2 * a, 2 * a + 1]);
  assert.deepEqual(rule.table.map(row => row.g), [2 * a, null, 2 * a + 2]);
  assert.equal(model.equalityCheck(a, 'same', 'yes', 'same').status, 'correct');
  assert.equal(model.equalityCheck(a, 'hole', 'no', 'domain').status, 'correct');
  assert.equal(model.equalityCheck(a, 'rule', 'no', 'rule').status, 'correct');
  assert.equal(model.equalityCheck(a, 'hole', 'yes', 'same').status, 'wrong');
  assert.equal(model.equalityCheck(a, 'rule', 'no', 'domain').status, 'wrong');
}
assert.equal(model.equalityCheck(2, 'same', '', '').status, 'incomplete');
assert.throws(() => model.equalityInfo(4, 'same'), RangeError);
assert.throws(() => model.equalityInfo(2, 'unknown'), RangeError);
console.log('domain and equality model: passed');
