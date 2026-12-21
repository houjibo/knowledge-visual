const assert=require('node:assert/strict');
const model=require('../math/high/assets/probability-laws-model');
const expected=[
  [[2,4,5,6],[4,6],[1,3,5]],
  [[1,2,3,4,5,6],[],[2,4,6]],
  [[1,2,3,4,5,6],[3,4],[5,6]],
  [[3,6],[6],[1,2,4,5]],
  [[2,4,6],[],[1,2,3,4,5,6]]
];
assert.equal(model.caseCount,expected.length);
for(let i=0;i<model.caseCount;i++) {
  const r=model.solve(i);
  assert.deepEqual([r.union,r.intersection,r.complement],expected[i]);
  assert.equal(r.union.length,r.A.length+r.B.length-r.intersection.length);
  assert.equal(r.complement.length,6-r.A.length);
  r.A.push(99); r.union.push(99);
  assert.ok(!model.solve(i).A.includes(99)); assert.ok(!model.solve(i).union.includes(99));
}
for(const invalid of [-1,5,0.5,'0',NaN]) assert.throws(()=>model.solve(invalid),RangeError);
console.log('Probability laws model passed.');
