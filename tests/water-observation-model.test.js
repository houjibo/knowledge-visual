const assert=require('node:assert/strict');
const m=require('../science/assets/water-observation-model.js');
const keys=Object.keys(m.expected);
for(let mask=0;mask<64;mask++){
  const record={...m.expected};
  keys.forEach((key,i)=>{if(mask & (1<<i)) record[key]='wrong';});
  assert.deepEqual(m.check(record),{complete:true,wrong:keys.filter((_,i)=>mask & (1<<i))});
}
for(const key of keys){
  const record={...m.expected}; delete record[key];
  assert.equal(m.check(record).complete,false);
}
assert.equal(m.check(null).complete,false);
assert.equal(m.comparison,'same-state-different-color');
assert.ok(Object.isFrozen(m.expected));
console.log('Water observation: 64 answer combinations and missing records checked.');
