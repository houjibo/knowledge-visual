const assert = require('node:assert/strict');
const model = require('../math/high/assets/parity-domain-model');

for (const family of model.families) for (const left of model.parameters)
  for (const right of model.parameters) for (const hole of model.holes) {
    const c = {family: family.id, left, right, hole: hole.id};
    const result = model.info(c);
    const symmetric = left === right && hole.id !== 'one';
    const parity = !symmetric ? 'neither' : family.id === 'square' ? 'even'
      : family.id === 'cube' ? 'odd' : 'neither';
    const reason = !symmetric ? 'domain' : family.id === 'square' ? 'even'
      : family.id === 'cube' ? 'odd' : 'values';
    assert.equal(result.symmetric, symmetric);
    assert.equal(result.parity, parity);
    assert.equal(model.check(c, {symmetric: symmetric ? 'yes' : 'no', parity, reason}).status, 'correct');
    assert.equal(model.contains(c, -left), true);
    assert.equal(model.contains(c, right), !(hole.id === 'one' && right === 1));
    if (!symmetric) {
      assert.equal(model.contains(c, result.witness.defined), true);
      assert.equal(model.contains(c, result.witness.missing), false);
      assert.equal(model.check(c, {symmetric: 'yes', parity: 'even', reason: 'even'}).wrongField, 'symmetric');
    } else assert.equal(result.witness, null);
    if (hole.id === 'zero') {
      assert.equal(model.valueAt(c, 0), null);
      assert.equal(result.segments.length, 2);
    }
    if (hole.id === 'one') assert.equal(model.valueAt(c, 1), null);
  }

const square = {family: 'square', left: 2, right: 2, hole: 'zero'};
assert.equal(model.info(square).parity, 'even');
assert.equal(model.probe(square, 1).positive, 1);
assert.equal(model.probe(square, 1).negative, 1);
assert.match(model.probe(square, 3).text, /这一对都不在定义域中，不能作为定义域不对称的证据/);
assert.match(model.probe(square, 3).text, /f\(3\)未定义，f\(−3\)未定义/);
const mixed = {family: 'mixed', left: 2, right: 2, hole: 'none'};
assert.equal(model.info(mixed).parity, 'neither');
assert.equal(model.probe(mixed, 1).positive, 2);
assert.equal(model.probe(mixed, 1).negative, 0);
assert.equal(model.check(mixed, {symmetric: 'yes', parity: 'neither', reason: 'even'}).wrongField, 'reason');
assert.equal(model.check(mixed, {symmetric: '', parity: '', reason: ''}).status, 'incomplete');
assert.throws(() => model.info({family: 'square', left: 4, right: 2, hole: 'none'}), RangeError);
assert.throws(() => model.probe(square, 0), RangeError);
console.log('parity domain model: 81 configurations passed');
