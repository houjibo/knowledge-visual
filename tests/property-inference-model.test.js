const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../chemistry/middle/assets/property-inference-model.js');
test('observations distinguish the given candidates and retain insufficient evidence', () => {
  const expected = [
    ['salt','NaCl','Na、Cl','明显高于纯水','未观察到气体'],
    ['carbonate','Na₂CO₃','Na、C、O','明显高于纯水','产生气体，另有记录确认是 CO₂'],
    ['sugar','C₁₂H₂₂O₁₁','C、H、O','接近纯水','未观察到气体'],
    ['unknown',null,null,'未记录','未记录']
  ];
  assert.equal(model.count,4);
  expected.forEach(([identity,formula,elements,conductivity,gas],i) => {
    const c = model.get(i);
    assert.deepEqual([c.identity,c.formula,c.elements,c.conductivity,c.gas],
      [identity,formula,elements,conductivity,gas]);
  });
  for (const i of [-1,4,.1,'0',null]) assert.equal(model.get(i),null);
});
