const assert=require('node:assert/strict');
const TitrationModel=require('../chemistry/uni/assets/titration-model.js');

const close=(actual,expected,tolerance=0.02)=>assert.ok(
  Math.abs(actual-expected)<=tolerance,
  `expected ${actual} to be within ${tolerance} of ${expected}`
);

assert.equal(TitrationModel.equivalentVolume(0.1,0.1),25);
assert.equal(TitrationModel.equivalentVolume(0,0.1),null);
assert.equal(TitrationModel.equivalentVolume(NaN,0.1),null);
assert.equal(TitrationModel.equivalentVolume(0.1,-1),null);

close(TitrationModel.calcPH(0,'strong-strong',0.1,0.1),13,1e-8);
close(TitrationModel.calcPH(25,'strong-strong',0.1,0.1),7,1e-8);
close(TitrationModel.calcPH(50,'strong-strong',0.1,0.1),1.48,0.01);

close(TitrationModel.calcPH(0,'weak-strong',0.1,0.1),2.88,0.02);
close(TitrationModel.calcPH(12.5,'weak-strong',0.1,0.1),4.76,0.02);
close(TitrationModel.calcPH(25,'weak-strong',0.1,0.1),8.72,0.02);
close(TitrationModel.calcPH(50,'weak-strong',0.1,0.1),12.52,0.02);

close(TitrationModel.calcPH(0,'strong-weak',0.1,0.1),11.12,0.02);
close(TitrationModel.calcPH(12.5,'strong-weak',0.1,0.1),9.25,0.02);
close(TitrationModel.calcPH(25,'strong-weak',0.1,0.1),5.28,0.02);
close(TitrationModel.calcPH(50,'strong-weak',0.1,0.1),1.48,0.02);

for(const type of ['strong-strong','weak-strong','strong-weak']){
  const values=[0,1,12.5,24.9,25,25.1,50,62.5].map(v=>TitrationModel.calcPH(v,type,0.1,0.1));
  assert.ok(values.every(Number.isFinite),`${type} pH values must be finite`);
  if(type==='weak-strong') assert.ok(values.every((v,i)=>i===0||v>=values[i-1]-1e-8));
  if(type==='strong-strong'||type==='strong-weak') assert.ok(values.every((v,i)=>i===0||v<=values[i-1]+1e-8));
}

for(const invalid of [NaN,Infinity,-1]) assert.equal(TitrationModel.calcPH(invalid,'strong-strong',0.1,0.1),null);
for(const type of ['other',null]) assert.equal(TitrationModel.calcPH(0,type,0.1,0.1),null);
assert.equal(TitrationModel.calcPH(0,'strong-strong',0,0.1),null);
assert.equal(TitrationModel.calcPH(0,'weak-strong',0.1,0),null);

console.log('University titration model: three initial, buffer and equivalence regions, excess titrant, and invalid inputs checked.');
