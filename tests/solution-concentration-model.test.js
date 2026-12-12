const assert = require('node:assert/strict');
const {records, readNumber, checkAnswers} = require('../chemistry/high/assets/solution-concentration-model');

const expected = [
  {id: 'salt-250', amount: ['0.1', '1/10'], volume: ['0.25', '1/4'], concentration: ['0.4', '2/5']},
  {id: 'salt-500', amount: ['0.1', '1/10'], volume: ['0.5', '1/2'], concentration: ['0.2', '1/5']},
  {id: 'sugar-500', amount: ['0.05', '1/20'], volume: ['0.5', '1/2'], concentration: ['0.1', '1/10']},
];
const before = JSON.stringify(records);
assert.equal(records.length, 3);
assert.ok(Object.isFrozen(records) && records.every(Object.isFrozen));
let checked = 0;
for (const row of expected) {
  for (const meaning of ['', 'water', 'solute', 'solution']) {
    for (const amount of [row.amount[0], '0.2', '']) {
      for (const volume of [row.volume[0], '250', '']) {
        for (const concentration of [row.concentration[0], '400', '']) {
          const answers = {meaning, amount, volume, concentration};
          const original = JSON.stringify(answers);
          const answer = checkAnswers(row.id, answers);
          const correct = meaning === 'solution' && amount === row.amount[0] && volume === row.volume[0] && concentration === row.concentration[0];
          assert.equal(answer.ok, correct, row.id + ' ' + original);
          assert.equal(JSON.stringify(answers), original);
          checked++;
        }
      }
    }
  }
  for (const amount of row.amount) {
    for (const volume of row.volume) {
      for (const concentration of row.concentration) {
        const answer = checkAnswers(row.id, {meaning: 'solution', amount, volume, concentration});
        assert.equal(answer.ok, true);
        for (const field of ['amount', 'volume', 'concentration']) assert.ok(Math.abs(answer[field] - Number(row[field][0])) < 1e-12);
      }
    }
  }
}
for (const invalid of ['', '0', '-1', '1/0', '0/0', 'Infinity', 'NaN', '0x10', '1e-1', '1/2/3', '1+2', '1 mol', '1,5']) assert.equal(readNumber(invalid), null, invalid);
assert.equal(readNumber(' １ ／ １０ '), 0.1);
assert.equal(readNumber('.25'), 0.25);
assert.deepEqual(checkAnswers('absent', {}), {ok: false, field: 'record', error: 'unknown'});
assert.deepEqual(checkAnswers('salt-250', {meaning: 'solution', amount: '1/0'}), {ok: false, field: 'amount', error: 'format'});
assert.equal(JSON.stringify(records), before);
console.log(checked, 'independent answer combinations and 24 decimal/fraction representations passed.');
