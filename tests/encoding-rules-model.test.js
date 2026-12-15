'use strict';
const assert = require('node:assert/strict');
const {groups, makeCodes, decode} = require('../computer/primary/assets/encoding-rules-model.js');

assert.deepEqual(groups.map(group => group.books.length), [3, 3]);
let combinations = 0;
for (const scheme of ['letters', 'numbers']) {
  for (let n = 0; n < 729; n++) {
    let value = n;
    const suffixes = Array.from({length: 6}, () => {
      const digit = String(value % 3 + 1);
      value = Math.floor(value / 3);
      return digit;
    });
    const result = makeCodes(scheme, Object.freeze(suffixes));
    const valid = new Set(suffixes.slice(0, 3)).size === 3 && new Set(suffixes.slice(3)).size === 3;
    assert.equal(Boolean(result.codes), valid);
    if (valid) {
      assert.equal(new Set(result.codes).size, 6);
      groups.flatMap(group => group.books).forEach((book, index) => {
        const prefix = scheme === 'letters' ? ['A', 'B'][Math.floor(index / 3)] : String(Math.floor(index / 3) + 1);
        assert.equal(result.codes[index], prefix + suffixes[index]);
        assert.equal(decode(result.codes, result.codes[index]), book);
      });
      assert.equal(decode(result.codes, 'missing'), null);
    } else assert.ok(result.error.includes('重复'));
    combinations++;
  }
}
for (const [scheme, values] of [['', []], ['__proto__', []], ['letters', []], ['letters', ['1','2','3','1','2','4']]]) {
  assert.ok(makeCodes(scheme, values).error);
}
assert.equal(decode(null, 'A1'), null);
assert.equal(decode(['A1','A1','A2','B1','B2','B3'], 'A1'), null);
assert.equal(combinations, 1458);
console.log('Encoding rules: 1458 assignments and all valid decodings checked.');
