'use strict';
const assert = require('node:assert/strict');
const {rounds, checkDigit, inspect, checkAnswer} = require('../computer/primary/assets/data-check-model.js');
assert.equal(checkDigit('000'), '0');
assert.equal(checkDigit('036'), '1');
assert.equal(checkDigit('247'), '7');
for (const value of [null, 123, '', '12', '1234', '1a3', '１２３']) assert.equal(checkDigit(value), null);
for (const value of [null, '', '123', '12345', '12a4']) assert.equal(inspect(value), null);
let mutations = 0;
for (let n = 0; n < 1000; n++) {
  const payload = String(n).padStart(3, '0');
  const packet = payload + checkDigit(payload);
  assert.equal([...packet].reduce((sum, d) => sum + Number(d), 0) % 10, 0);
  assert.equal(inspect(packet).valid, true);
  for (let position = 0; position < 4; position++) {
    for (let digit = 0; digit < 10; digit++) {
      if (String(digit) === packet[position]) continue;
      const changed = packet.slice(0, position) + digit + packet.slice(position + 1);
      assert.equal(inspect(changed).valid, false);
      mutations++;
    }
  }
}
assert.equal(mutations, 36000);
assert.equal(inspect('0361').valid, true);
assert.equal(inspect('0631').valid, true);
assert.equal(inspect('2977').valid, false);
assert.equal(inspect('5088').valid, false);
for (const task of rounds) {
  assert.equal(inspect(task.original).valid, true);
  const result = inspect(task.received);
  assert.equal(checkAnswer(task.received, result.expected, result.valid ? 'valid' : 'invalid'), true);
  assert.equal(checkAnswer(task.received, result.expected, result.valid ? 'invalid' : 'valid'), false);
  assert.equal(checkAnswer(task.received, '', 'valid'), false);
}
console.log('Data check: 1000 payloads, 36000 single-digit changes, swaps and answer boundaries checked.');
