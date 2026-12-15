const assert = require('node:assert/strict');
const model = require('../ai/uni/assets/agent-environments-model');
const expected = {
  thermostat: ['full', 'deterministic', 'reflex'],
  delivery: ['partial', 'deterministic', 'goal'],
  dispatch: ['full', 'stochastic', 'utility'],
  greenhouse: ['partial', 'stochastic', 'reflex']
};
let checked = 0;
for (const [id, truth] of Object.entries(expected)) {
  for (const observability of ['full', 'partial'])
    for (const dynamics of ['deterministic', 'stochastic'])
      for (const agent of ['reflex', 'goal', 'utility']) {
        const result = model.evaluate(id, {observability, dynamics, agent});
        const matches = [observability, dynamics, agent].map((value, i) => value === truth[i]);
        assert.deepEqual(result.results.map(r => r.correct), matches);
        assert.equal(result.correct, matches.every(Boolean));
        assert.ok(result.results.every(r => r.reason.length > 0));
        checked++;
      }
}
assert.equal(model.scenarios.length, Object.keys(expected).length);
assert.throws(() => model.getScenario('missing'));
assert.throws(() => model.evaluate('thermostat', {observability:'full', dynamics:'wrong', agent:'reflex'}));
console.log(`Agent environments: ${checked} answer combinations checked.`);
