const assert=require('node:assert/strict');
const m=require('../chemistry/high/assets/inquiry-process-model');
for (const [v,means] of [['concentration',[43,23]],['area',[42,21]]]) {
  const r=m.run(v); assert.deepEqual(r.means,means);
  assert.equal(r.times[0].length,3); assert.ok(r.means[1]<r.means[0]);
  r.times[0][0]=999; assert.notEqual(m.run(v).times[0][0],999);
}
assert.throws(()=>m.run('unknown'),RangeError);
assert.throws(()=>m.run('toString'),RangeError);
console.log('Inquiry process model passed.');
