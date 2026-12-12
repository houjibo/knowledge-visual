'use strict';
const assert = require('node:assert/strict');
const model = require('../chemistry/uni/assets/formation-enthalpy-model.js');
const expected = {
  'combustion-liquid': [-7487, -96518, -89031, 'exothermic'],
  'combustion-vapor': [-7487, -87718, -80231, 'exothermic'],
  'two-water-vaporization': [-57166, -48366, 8800, 'endothermic'],
  'water-cycle': [-28583, -28583, 0, 'zero']
};
assert.deepEqual(Object.fromEntries(Object.entries(model.species).map(([id, v]) => [id, v.centsPerMol])), {
  'methane-g': -7487, 'oxygen-g': 0, 'carbon-dioxide-g': -39352, 'water-l': -28583, 'water-g': -24183});
const atoms = {'methane-g': [1,4,0], 'oxygen-g': [0,0,2], 'carbon-dioxide-g': [1,0,2], 'water-l': [0,2,1], 'water-g': [0,2,1]};
for (const [id, [reactants, products, delta, kind]] of Object.entries(expected)) {
  const m = model.calculate(id);
  assert.deepEqual([m.reactantCents, m.productCents, m.deltaCents, m.kind], [reactants, products, delta, kind]);
  const total = terms => terms.reduce((s, t) => s.map((v, i) => v + atoms[t.id][i] * t.moles), [0,0,0]);
  assert.deepEqual(total(m.record.reactants), total(m.record.products));
  if (m.record.intermediate.length) assert.deepEqual(total(m.record.reactants), total(m.record.intermediate));
  assert.equal(m.legCents.reduce((a, b) => a + b, 0), delta);
  assert.equal(m.diagram.valid, true);assert.equal(m.diagram.deltaCents, delta);
  const answer = {reactants: (reactants/100).toFixed(2), products: (products/100).toFixed(2), delta: (delta/100).toFixed(2), kind};
  assert.equal(model.check(id, answer).solved, true);
  for (const key of ['reactants', 'products', 'delta']) {
    for (const raw of ['', ' ', 'NaN', 'Infinity', '1e309', '1.001', '<img>']) assert.equal(model.check(id, {...answer, [key]: raw}).complete, false);
    assert.equal(model.check(id, {...answer, [key]: (Number(answer[key]) + .01).toFixed(2)}).solved, false);
  }
  for (const other of ['', 'exothermic', 'endothermic', 'zero']) if (other !== kind) assert.equal(model.check(id, {...answer, kind: other}).solved, false);
  assert.ok(Object.isFrozen(m) && Object.isFrozen(m.record) && Object.isFrozen(m.legCents) && Object.isFrozen(m.record.reactants));
}
assert.equal(model.calculate('combustion-liquid').deltaCents + model.calculate('two-water-vaporization').deltaCents, model.calculate('combustion-vapor').deltaCents);
assert.deepEqual(model.calculate('water-cycle').legCents, [4400, -4400]);
assert.throws(() => model.calculate('unknown'));
console.log('Formation enthalpy: four independent weighted records, atom balances, exact phase-sensitive sums, Hess relation, two nonzero cycle legs, input/revision rejections and immutable data passed.');
