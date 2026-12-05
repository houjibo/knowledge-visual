const assert=require('node:assert/strict');const m=require('../math/high/assets/periodic-wheel-model');
const examples={
 bottom:{family:'cos',A:'-12',D:'15',k:String(1/24),q:'0',prediction:String(15-12*Math.cos(7*Math.PI/24)),assumption:'uniform'},
 right:{family:'sin',A:'8',D:'10',k:'.05',q:'0',prediction:String(10+8*Math.sin(9*Math.PI/20)),assumption:'uniform'},
 slanted:{family:'sin',A:'10',D:'13',k:String(-1/30),q:String(1/6),prediction:String(13+10*Math.sin(Math.PI/6-11*Math.PI/30)),assumption:'uniform'}
};
for(const [id,answer]of Object.entries(examples)){
 assert.equal(m.check(id,answer).status,'correct');
 assert.equal(m.check(id,{...answer,q:String(+answer.q+2)}).status,'correct');
 const f=m.formula(answer),s=m.scenario(id);
 for(let t=0;t<=2*s.period;t+=s.period/13)assert.ok(Math.abs(m.evaluate(f,t)-m.physical(id,t).height)<1e-10);
 assert.equal(m.check(id,{...answer,k:String(3* +answer.k)}).status,'wrong');
 assert.equal(m.check(id,{...answer,assumption:'always'}).status,'wrong');
 assert.equal(m.check(id,{...answer,prediction:'999'}).status,'wrong');
 for(const key of ['A','D','k','q','prediction']){
  assert.equal(m.check(id,{...answer,[key]:''}).status,'invalid');
  assert.equal(m.check(id,{...answer,[key]:'Infinity'}).status,'invalid');
 }
}
const alternate={family:'sin',A:'12',D:'15',k:String(1/24),q:'-.5',prediction:examples.bottom.prediction,assumption:'uniform'};
assert.equal(m.check('bottom',alternate).status,'correct');
assert.equal(m.check('bottom',{...alternate,A:'-12',q:'.5'}).status,'correct');
assert.equal(m.check('bottom',{...examples.bottom,k:String(-1/24)}).status,'correct');
assert.equal(m.check('bottom',{...alternate,k:String(-1/24)}).status,'correct');
assert.equal(m.check('right',{...examples.right,k:'-.05'}).status,'wrong');
assert.equal(m.check('right',{...examples.right,k:'-.05',A:'-8'}).status,'correct');
assert.equal(m.check('right',{...examples.right,k:'0'}).status,'invalid');
assert.equal(m.check('right',{...examples.right,A:'0'}).status,'invalid');
assert.throws(()=>m.physical('bottom',-1),RangeError);
assert.deepEqual(m.samples('bottom').map(p=>Math.round(p.height)),[3,15,27,15,3]);
console.log('Periodic wheel: three physical scenarios, equivalent signed sine/cosine forms, period aliases, prediction, units/conditions and invalid inputs passed.');
