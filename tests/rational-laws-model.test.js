const {test} = require('node:test');
const assert = require('node:assert/strict');
const model = require('../math/middle/assets/rational-laws-model.js');

test('each finite rewrite has one equivalent result and the expected law', () => {
    const expected = [-17 + 28 + 17, 25 * -7 * 4, 19 * -3 + 19 * 13, (-1 / 2) * 7 + (-1 / 2) * 3];
    model.cases.forEach((item, index) => {
        assert.equal(item.value, expected[index]);
        const rewriteValues = [[28, -28, -6], [-203, 93, -700], [-741, 190, 29], [-10.5, 9.5, -5]];
        assert.deepEqual(item.rewrites.map(option => option.value), rewriteValues[index]);
        assert.equal(item.rewrites.filter(option => option.value === item.value).length, 1);
        const answer = item.rewrites.findIndex(option => option.value === item.value);
        assert.deepEqual(model.check(item.id, answer, item.law, String(item.value)),
            {rewrite: true, law: true, result: true});
        assert.deepEqual(model.check(item.id, -1, '减法结合律', '0'),
            {rewrite: false, law: false, result: false});
    });
});

test('subtraction grouping has a counterexample', () => {
    assert.equal((12 - 7) - 5, 0);
    assert.equal(12 - (7 - 5), 10);
    assert.throws(() => model.check('missing', 0, '', ''));
});
