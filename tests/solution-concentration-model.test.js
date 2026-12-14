const assert = require('node:assert/strict');
const {records, targetRecords, volumeDeviationCases, readNumber, checkAnswers, checkTargetAnswers, checkVolumeDeviation} = require('../chemistry/high/assets/solution-concentration-model');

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
assert.equal(targetRecords.length, 3);
assert.ok(Object.isFrozen(targetRecords) && targetRecords.every(Object.isFrozen));
const targets = [
  {id: 'target-salt-500', volume: '0.5', amount: '0.1', mass: '5.85'},
  {id: 'target-glucose-250', volume: '0.25', amount: '0.025', mass: '4.5'},
  {id: 'target-sugar-400', volume: '0.4', amount: '0.02', mass: '6.84'},
];
for (const row of targets) {
  const answer = checkTargetAnswers(row.id, row);
  assert.equal(answer.ok, true, row.id);
  for (const field of ['volume', 'amount', 'mass']) assert.ok(Math.abs(answer[field] - Number(row[field])) < 1e-12);
  for (const field of ['volume', 'amount', 'mass']) {
    const wrong = {...row, [field]: ''};
    assert.deepEqual(checkTargetAnswers(row.id, wrong), {ok: false, field, error: 'empty'});
    wrong[field] = 'abc';
    assert.deepEqual(checkTargetAnswers(row.id, wrong), {ok: false, field, error: 'format'});
    wrong[field] = '0';
    assert.deepEqual(checkTargetAnswers(row.id, wrong), {ok: false, field, error: 'format'});
    wrong[field] = String(Number(row[field]) * 10);
    assert.deepEqual(checkTargetAnswers(row.id, wrong), {ok: false, field, error: 'incorrect'});
  }
}
assert.equal(checkTargetAnswers('target-salt-500', {volume: '1/2', amount: '1/10', mass: '117/20'}).ok, true);
assert.equal(checkTargetAnswers('target-glucose-250', {volume: '1/4', amount: '1/40', mass: '9/2'}).ok, true);
assert.equal(checkTargetAnswers('target-sugar-400', {volume: '2/5', amount: '1/50', mass: '171/25'}).ok, true);
assert.deepEqual(checkTargetAnswers('absent', {}), {ok: false, field: 'record', error: 'unknown'});
assert.deepEqual(checkTargetAnswers('target-salt-500', {volume: '500', amount: '0.1', mass: '5.85'}), {ok: false, field: 'volume', error: 'incorrect'});
assert.deepEqual(checkTargetAnswers('target-salt-500', {volume: '1/0', amount: '0.1', mass: '5.85'}), {ok: false, field: 'volume', error: 'format'});
assert.equal(volumeDeviationCases.length, 3);
assert.ok(Object.isFrozen(volumeDeviationCases) && volumeDeviationCases.every(Object.isFrozen));
for (const row of [
  {id: 'endpoint-under', relation: 'higher', concentration: '0.25', fraction: '1/4', result: 0.25},
  {id: 'endpoint-target', relation: 'equal', concentration: '0.2', fraction: '1/5', result: 0.2},
  {id: 'endpoint-over', relation: 'lower', concentration: '0.16', fraction: '4/25', result: 0.16},
]) {
  const answer = checkVolumeDeviation(row.id, {relation: row.relation, concentration: row.concentration});
  assert.equal(answer.ok, true, row.id);
  assert.ok(Math.abs(answer.concentration - row.result) < 1e-12);
  assert.equal(answer.amount, 0.1);
  assert.equal(answer.targetConcentration, 0.2);
  assert.ok(checkVolumeDeviation(row.id, {relation: row.relation, concentration: row.fraction}).ok, row.id + ' fraction');
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: '', concentration: row.concentration}), {ok: false, field: 'relation', error: 'empty'});
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: 'unknown', concentration: row.concentration}), {ok: false, field: 'relation', error: 'format'});
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: row.relation === 'higher' ? 'lower' : 'higher', concentration: row.concentration}), {ok: false, field: 'relation', error: 'incorrect'});
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: row.relation, concentration: ''}), {ok: false, field: 'concentration', error: 'empty'});
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: row.relation, concentration: '1/0'}), {ok: false, field: 'concentration', error: 'format'});
  assert.deepEqual(checkVolumeDeviation(row.id, {relation: row.relation, concentration: String(row.result + 0.01)}), {ok: false, field: 'concentration', error: 'incorrect'});
}
assert.deepEqual(checkVolumeDeviation('absent', {}), {ok: false, field: 'record', error: 'unknown'});
assert.equal(JSON.stringify(records), before);
console.log(checked, 'independent forward answer combinations, 36 target-calculation boundary checks and three volume-deviation cases passed.');
