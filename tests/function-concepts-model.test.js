const assert=require('node:assert/strict');
const model=require('../math/middle/assets/function-concepts-model');
for(const [i,max,start,step,continuous] of [[0,6,12,-2,true],[1,5,5,3,false]]) {
  for(let x=0;x<=max;x++) {
    const c=model.solve(i,x);
    assert.equal(c.value,start+step*x);
    assert.equal(c.continuous,continuous);
    assert.deepEqual(c.points[x],[x,c.value]);
    c.points[x][1]=999;
    assert.notEqual(model.solve(i,x).points[x][1],999);
  }
  for(const x of [-1,max+1,NaN,Infinity]) assert.throws(()=>model.solve(i,x),RangeError);
}
assert.equal(model.solve(0,0.5).value,11);
assert.throws(()=>model.solve(1,0.5),RangeError);
assert.throws(()=>model.solve(2,0),RangeError);
console.log('Function concepts model passed.');
