const assert = require('node:assert/strict');
const {functions, shifts, inspect} = require('../math/high/assets/period-shift-model');

for (const [key, fn] of Object.entries(functions)) {
  for (const shift of shifts) {
    const result = inspect(key, shift);
    const expected = fn.leastPi !== null && Number.isInteger(shift / fn.leastPi);
    assert.equal(result.period, expected, `${key}, ${shift}π`);
    assert.equal(result.least, expected && shift === fn.leastPi, `${key}, ${shift}π least`);
    if (!expected) {
      assert.ok(result.witness, `${key}, ${shift}π needs a counterexample`);
      assert.ok(result.witness.before === null || result.witness.after === null ||
        Math.abs(result.witness.before - result.witness.after) > 1e-8);
    }
  }
}
assert.equal(inspect('tan', 0.5).witness.after, null);
assert.equal(inspect('sin', 1).witness.x, Math.PI / 4);
assert.equal(inspect('sin2', 0.5).witness.x, Math.PI / 4);
assert.throws(() => inspect('sin', 0));
console.log('period shift model: all function/shift combinations passed');
