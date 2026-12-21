const assert=require('node:assert/strict');
const {cases,isSolution,check}=require('../math/middle/assets/linear-equation-link-model');
for(const [i,c] of cases.entries()){
  assert.ok(c.options.some(p=>isSolution(c,p)));
  assert.ok(c.options.some(p=>!isSolution(c,p)));
  for(const [j,p] of c.options.entries()) for(const [k,q] of c.options.entries()){
    const expected=isSolution(c,p)&&!isSolution(c,q)?'correct':'points';
    assert.equal(check(i,String(i),j,k,'many'),expected);
  }
}
assert.equal(check(0,'1',0,1,'many'),'rule');
assert.equal(check(0,'0',0,1,'one'),'vertical');
assert.equal(check(0,'0',NaN,1,'many'),'input');
console.log('Linear equation link model passed.');
