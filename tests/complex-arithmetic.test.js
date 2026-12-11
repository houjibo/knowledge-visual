const assert = require('node:assert/strict');
const {calculate, check, resultText} = require('../math/high/assets/complex-arithmetic.js');

let pairs = 0;
let zeroDivisors = 0;
for (let a = -10; a <= 10; a++) {
  for (let b = -10; b <= 10; b++) {
    for (let c = -10; c <= 10; c++) {
      for (let d = -10; d <= 10; d++) {
        const first = {a: a / 2, b: b / 2};
        const second = {a: c / 2, b: d / 2};
        const difference = calculate('difference', first, second);
        // Adding the proposed displacement to the second point must recover the first.
        assert.equal(2n * difference.real.n + BigInt(c) * difference.real.d, BigInt(a) * difference.real.d);
        assert.equal(2n * difference.imaginary.n + BigInt(d) * difference.imaginary.d, BigInt(b) * difference.imaginary.d);
        const quotient = calculate('quotient', first, second);
        if (c === 0 && d === 0) {
          assert.equal(quotient, null);
          zeroDivisors++;
        } else {
          // Independently multiply the simplified real and imaginary components by z₂.
          const den = quotient.real.d * quotient.imaginary.d;
          const x = quotient.real.n * quotient.imaginary.d;
          const y = quotient.imaginary.n * quotient.real.d;
          assert.equal(x * BigInt(c) - y * BigInt(d), BigInt(a) * den);
          assert.equal(x * BigInt(d) + y * BigInt(c), BigInt(b) * den);
        }
        pairs++;
      }
    }
  }
}

const first = {a: 2, b: 1};
const second = {a: 2, b: 3};
const trial = (r, i) => check('quotient', first, second, r, i, false);
assert.equal(resultText(calculate('quotient', first, second)), '7/13−4/13i');
assert.ok(trial('14 / 26', '−8/26').ok);
assert.ok(trial('−14 / −26', '+8 / -26').ok);
for (const bad of ['', ' ', '.', '+', '1 2', '7 / 0', '1//2', '1e5', 'NaN', 'Infinity', '0.53846153846153846', '7'.repeat(33)]) {
  assert.equal(trial(bad, '-4/13').ok, false, bad);
}
const zero = {a: 0, b: 0};
assert.match(check('quotient', first, zero, '0', '0', false).message, /不能得到非零/);
assert.match(check('quotient', zero, zero, '', '', true).message, /不能确定唯一/);
assert.ok(check('quotient', zero, second, '-0', '0/3', false).ok);
assert.ok(check('difference', {a: 0.5, b: -1.5}, zero, '+.500', '−3/2', false).ok);
assert.throws(() => calculate('product', first, second), RangeError);
assert.throws(() => calculate('quotient', {a: 0.25, b: 1}, second), RangeError);
assert.equal(pairs, 194481);
assert.equal(zeroDivisors, 441);
console.log('Complex arithmetic:', pairs, 'ordered pairs checked by addition and multiplication, including', zeroDivisors, 'zero divisors.');
