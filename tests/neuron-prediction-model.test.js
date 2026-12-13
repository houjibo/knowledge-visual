'use strict';
const assert=require('node:assert/strict'),m=require('../ai/uni/assets/neuron-prediction-model.js');
const weights=[-20,-15,-10,-5,0,5,10,15,20];let configurations=0;
for(let x1=0;x1<=10;x1++)for(let x2=0;x2<=10;x2++)for(const w1 of weights)for(const w2 of weights)for(const b of weights){
  const p={x1,x2,w1,w2,b},before=JSON.stringify(p),r=m.forward(p),n=BigInt(w1)*BigInt(x1)+BigInt(w2)*BigInt(x2)+10n*BigInt(b);
  assert.equal(r.zHundredths,Number(n));assert.equal(r.relation,n<0?'lt':n>0?'gt':'eq');assert.ok(r.activation>0&&r.activation<1);
  assert.ok(Math.abs(r.activation+(m.forward({...p,w1:-w1,w2:-w2,b:-b}).activation)-1)<1e-14);
  assert.equal(JSON.stringify(p),before);assert.ok(Object.isFrozen(r));configurations++;
}
assert.equal(configurations,88209);
const answers=[{z:'0.70',relation:'gt',effect:'dec'},{z:'-.30',relation:'lt',effect:'inc'},{z:'-0.00',relation:'eq',effect:'same'}];
assert.deepEqual(m.questions.map(q=>m.expected(q).zHundredths),[70,-30,0]);assert.deepEqual(m.questions.map(q=>m.expected(q).effect),['dec','inc','same']);
let graded=0;
for(const[i,q]of m.questions.entries())for(let n=-60;n<=60;n++)for(const relation of['lt','eq','gt'])for(const effect of['dec','same','inc']){
  const raw=(n/10).toFixed(1),g=m.grade(q,{z:raw,relation,effect});assert.equal(g.complete,true);
  assert.equal(g.correct,n*10===[70,-30,0][i]&&relation===answers[i].relation&&effect===answers[i].effect);graded++;
}
assert.equal(graded,3267);
for(const q of m.questions)for(const raw of['',' ','2g','0x10','1e0','1.2.3','Infinity','NaN','1,2','0'.repeat(65)])assert.equal(m.grade(q,{z:raw,relation:'eq',effect:'same'}).complete,false);
function fill(s,id,draft){for(const[k,v]of Object.entries(draft))s=m.edit(s,id,k,v);return s;}
let s=m.create();const original=JSON.stringify(s);assert.equal(m.summary(s).eligible,false);
s=m.check(s,'p1');assert.equal(s.records[0].first,null);assert.equal(m.summary(s).firstSubmitted,0);
s=fill(s,'p1',{z:'1e0',relation:'gt',effect:'dec'});s=m.check(s,'p1');assert.equal(s.records[0].first,null);
s=m.assist(s,'p1');s=fill(s,'p1',{z:'0.7',relation:'gt',effect:'inc'});s=m.check(s,'p1');
const first=JSON.stringify(s.records[0].first);assert.equal(s.records[0].first.assisted,true);assert.equal(m.summary(s).firstCorrect,0);
s=m.edit(s,'p1','effect','dec');assert.equal(m.result(s,'p1').checked,false);s=m.check(s,'p1');assert.equal(JSON.stringify(s.records[0].first),first);assert.equal(m.summary(s).currentCorrect,1);
s=m.resetQuestion(s,'p1');assert.equal(JSON.stringify(s.records[0].first),first);assert.equal(m.summary(s).currentCorrect,0);
for(const[i,q]of m.questions.entries()){s=fill(s,q.id,answers[i]);s=m.check(s,q.id);}
let summary=m.summary(s);assert.equal(summary.currentCorrect,3);assert.equal(summary.firstCorrect,2);assert.equal(summary.independentFirstCorrect,2);assert.equal(summary.assistedFirst,1);assert.equal(summary.verified,false);
s=m.verify(s);assert.equal(m.summary(s).verified,true);assert.ok(Object.isFrozen(s)&&Object.isFrozen(s.records)&&Object.isFrozen(s.records[0].first.answer));
assert.throws(()=>{s.records[0].first.answer.z='0.70';},TypeError);
const prior=s;s=m.edit(s,'p3','z','0.01');assert.equal(m.summary(s).eligible,false);assert.throws(()=>m.summary(prior),TypeError);
assert.throws(()=>m.summary(JSON.parse(JSON.stringify(s))),TypeError);assert.throws(()=>m.edit(s,'unknown','z','1'),RangeError);assert.throws(()=>m.edit(s,'p1','unknown','1'),TypeError);
for(const p of[{},null,{x1:11,x2:0,w1:0,w2:0,b:0},{x1:0,x2:0,w1:0.5,w2:0,b:0},{x1:0,x2:0,w1:0,w2:0,b:21}])assert.throws(()=>m.forward(p),RangeError);
assert.equal(original,JSON.stringify(m.create()));
console.log(`Neuron prediction: ${configurations} exact-integer forward cases and ${graded} independent answer combinations; raw grammar, first/assisted corrections, reset, explicit verification, immutable and stale/forged state checks passed.`);
