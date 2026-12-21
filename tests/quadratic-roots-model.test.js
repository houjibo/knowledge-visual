const assert=require('node:assert/strict');
const m=require('../math/middle/assets/quadratic-roots-model.js');
for(const [i,l,u] of [[0,1.4,1.5],[1,-1.5,-1.4]]){
  assert.equal(m.check(i,l,u,'bracket'),'correct');
  assert.ok(m.value(m.cases[i],l)*m.value(m.cases[i],u)<0);
}
assert.equal(m.check(0,-1.5,-1.4,'bracket'),'interval');
assert.equal(m.check(0,1.2,1.3,'bracket'),'signs');
assert.equal(m.check(0,'',1.5,'bracket'),'input');
assert.equal(m.check(2,1,'','exact'),'correct');
assert.equal(m.check(2,0,'','exact'),'tangent');
assert.equal(m.check(3,'','','none'),'correct');
assert.equal(m.check(3,'','','bracket'),'choice');
for(let n=-40;n<40;n++){
  const l=n/10,u=(n+1)/10;
  for(const i of [0,1]){
    const expected=(i===0?n===14:n===-15)?'correct':(i===0?l<=0:u>=0)?'interval':'signs';
    assert.equal(m.check(i,l,u,'bracket'),expected);
  }
}
