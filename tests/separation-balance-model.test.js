const assert=require('node:assert/strict');
const model=require('../chemistry/high/assets/separation-balance-model');
for(const [goal,method] of [['solids','evaporate'],['solids','distill'],['all','distill']]){
  const r=model.solve(goal,method);
  for(const k of ['sand','salt','water']) {
    assert.equal(r.residue[k]+r.filtrate[k],r.initial[k]);
    assert.equal(r.salt[k]+r.water[k],r.filtrate[k]);
  }
  assert.equal(r.waterCollected,method==='distill');
  r.initial.sand=999;assert.equal(model.solve(goal,method).initial.sand,3);
}
assert.throws(()=>model.solve('all','evaporate'),RangeError);
assert.throws(()=>model.solve('unknown'),RangeError);
assert.throws(()=>model.solve('solids','filter'),RangeError);
console.log('Separation balance model passed.');
