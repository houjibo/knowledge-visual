const assert=require('node:assert/strict');
const m=require('../ai/primary/collection-model');
let combinations=0;
for(const color of Object.keys(m.fields.color))for(const shape of Object.keys(m.fields.shape))
  for(const label of Object.keys(m.fields.label))for(const review of ['pending','confirmed','excluded','invalid']){
    const r={color,shape,label,review};
    assert.equal(m.validRecord(r),true);
    const s=m.summarize([r]);
    const confirmed=review==='confirmed'&&label!=='unknown';
    assert.equal(s.confirmed,Number(confirmed));
    assert.equal(s.excluded,Number(review==='excluded'));
    assert.equal(s.pending,Number(!confirmed&&review!=='excluded'));
    assert.equal(s.ready,false);combinations++;
  }
const a={color:'red',shape:'long',label:'pencil',review:'confirmed'};
const b={color:'white',shape:'square',label:'eraser',review:'confirmed'};
const x={color:'other',shape:'other',label:'unknown',review:'excluded'};
assert.equal(m.summarize([a,a,a,b]).ready,true);
assert.equal(m.summarize([a,a,a,a]).ready,false);
assert.equal(m.summarize([a,a,b,x]).ready,false);
assert.equal(m.summarize([a,a,b,b,x]).ready,true);
assert.equal(m.summarize([a,a,b,b,{...x,review:'pending'}]).ready,false);
assert.equal(m.summarize([a,a,b,b,{...x,review:'confirmed'}]).ready,false);
assert.equal(m.summarize([a,a,b,b,{}]).ready,false);
assert.equal(m.summarize(null).ready,false);
assert.equal(m.validRecord({color:'red'}),false);
let answers=0;
for(const f of ['blue','pencil','ruler',''])for(const u of ['guess','hold','copy',''])
  for(const r of ['keep','delete','again','']){
    const result=m.checkAnswers({feature:f,uncertain:u,review:r});
    assert.deepEqual(result.map(x=>x.correct),[f==='blue',u==='hold',r==='again']);answers++;
  }
assert.equal(combinations,384);assert.equal(answers,64);
console.log('Collection: 384 record states and 64 answer combinations checked.');
