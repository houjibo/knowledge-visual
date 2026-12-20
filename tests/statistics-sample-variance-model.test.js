const assert=require('node:assert/strict');
const M=require('../math/high/assets/statistics-sample-variance-model');
const expected=[[[4,4,6,6],4,1],[[2,4,6,8],20,5],[[3,7,5,5],8,2]];
for(let i=0;i<expected.length;i++){
  const [values,sum,variance]=expected[i],s=M.snapshot(i);
  assert.deepEqual(s.values,values);assert.equal(new Set(s.ids).size,4);
  assert.equal(s.mean,5);assert.equal(s.sumSquares,sum);assert.equal(s.variance,variance);
  assert.equal(s.deviations.reduce((a,b)=>a+b,0),0);
  assert.equal(M.checkVariance(i,5,sum,variance),true);
  assert.equal(M.checkVariance(i,5,sum,sum/3),false);
  assert.equal(M.checkVariance(i,4,sum,variance),false);
  assert.equal(M.checkVariance(i,5,NaN,variance),false);
  s.ids[0]=99;assert.notEqual(M.snapshot(i).ids[0],99);
}
for(const x of [-1,3,.5,NaN,'0'])assert.throws(()=>M.snapshot(x),RangeError);
assert.equal(M.checkMean(0,Infinity),false);
console.log('Sample variance: three independent sample calculations and invalid inputs checked.');
