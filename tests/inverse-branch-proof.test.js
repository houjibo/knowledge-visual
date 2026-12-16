const assert=require('node:assert/strict');
const model=require('../math/middle/assets/inverse-branch-proof');
const expected={difference:'negative',denominator:'positive',order:'positive',positive:'down',negative:'up',cross:'no'};
assert.deepEqual(Object.fromEntries(model.questions.map(q=>[q.id,q.answer])),expected);
let cases=0;
for(const k of [-1000,-17.125,-1,-0.001,0.001,1,8,1000])
  for(const x1 of [-1000,-7,-1,-0.01,0.001,1,5])
    for(const x2 of [-999,-6,-0.5,-0.001,0.01,2,1000]){
      const s=model.example({k,x1,x2});
      const valid=x1<x2&&Math.sign(x1)===Math.sign(x2);
      assert.equal(s.ok,valid);
      if(valid){
        assert.equal(Math.sign(s.difference),Math.sign(k)*-1);
        assert.equal(s.direction,k>0?'decreasing':'increasing');
        const direct=k/x2-k/x1;
        assert.ok(Math.abs(s.difference-direct)<=1e-9*Math.max(1,Math.abs(direct)));
        assert.equal(model.check({k,x1,x2},expected).ok,true);
      }
      cases++;
    }
for(const bad of ['',0,'-0','1e2','1.0001','Infinity',1001,'x',null])
  assert.equal(model.example({k:bad,x1:1,x2:2}).ok,false);
assert.equal(model.example({k:1,x1:-1,x2:1}).reason,'branch');
assert.equal(model.example({k:1,x1:2,x2:1}).reason,'order');
let combinations=0;
function visit(i,answers){
  if(i===model.questions.length){
    const r=model.check({k:3,x1:1,x2:2},answers);
    assert.deepEqual(r.results.map(x=>x.correct),model.questions.map(q=>answers[q.id]===expected[q.id]));
    assert.equal(r.ok,Object.entries(expected).every(([k,v])=>answers[k]===v));
    combinations++;return;
  }
  const q=model.questions[i];
  for(const v of [...Object.keys(q.options),''])visit(i+1,{...answers,[q.id]:v});
}
visit(0,{});
assert.equal(combinations,4096);
console.log('Inverse branch proof: '+cases+' numeric cases and '+combinations+' answer combinations checked.');
