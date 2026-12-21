const assert=require('node:assert/strict');
const m=require('../chemistry/high/assets/redox-transfer-model.js');
for(const [i,expected,ox,red] of [[0,2,'b','a'],[1,12,'b','a'],[2,2,'a','b']]){
  const r=m.calculate(i);
  assert.equal(r.lost,expected);assert.equal(r.gained,expected);
  assert.equal(r.changes.reduce((a,b)=>a+b,0),0);
  assert.equal(m.check(i,ox,red,expected),'correct');
  assert.equal(m.check(i,red,ox,expected),'oxidant');
  assert.equal(m.check(i,ox,ox,expected),'reductant');
  assert.equal(m.check(i,ox,red,expected+1),'electrons');
}
assert.equal(m.check(0,'','',''),'input');
