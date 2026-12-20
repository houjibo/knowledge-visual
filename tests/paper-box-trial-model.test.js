const assert=require('node:assert/strict');
const m=require('../science/assets/paper-box-trial-model');
const r={item:'short','first-length':'6','first-width':'4','first-height':'2',
  'revised-length':'8','revised-width':'4.5','revised-height':'2',
  'first-fit':'no','revised-fit':'yes',observation:'盒底太短',change:'增加底面长度',reflection:'积木能平放'};
assert.deepEqual(m.check(r),{ok:true,errors:[],first:{length:-1,width:0,height:0},revised:{length:1,width:0.5,height:0}});
for(const key of Object.keys(r)){
 const invalid={...r,[key]:''};assert.equal(m.check(invalid).ok,false);
}
for(const bad of ['0','-1','101','1e2','2.22','NaN'])assert.equal(m.measurement(bad),null);
assert.equal(m.check({...r,'revised-fit':'no'}).ok,true);
assert.equal(m.check({...r,reflection:'字'.repeat(121)}).ok,false);
console.log('Paper trial prototype passed');
