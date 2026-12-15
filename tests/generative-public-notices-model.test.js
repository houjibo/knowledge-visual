const assert=require('node:assert/strict');
const model=require('../ai/high/assets/generative-public-notices-model.js');
const both={ungrounded:true,grounded:true};
assert.equal(model.check({},model.answers).ready,false);
assert.equal(model.check({ungrounded:true},model.answers).ready,false);
assert.equal(model.check({grounded:true},model.answers).ready,false);
assert.deepEqual(model.check(both,model.answers),{ready:true,wrong:[]});
const keys=Object.keys(model.answers);
for(let mask=0;mask<16;mask++){
  const choices={...model.answers};
  keys.forEach((key,i)=>{if(mask & (1<<i)) choices[key]='wrong';});
  const before=JSON.stringify(choices);
  assert.deepEqual(model.check(both,choices).wrong,keys.filter((_,i)=>mask & (1<<i)));
  assert.equal(JSON.stringify(choices),before);
}
assert.deepEqual(model.check(both,null).wrong,keys);
assert.match(model.drafts.grounded,/东门站/);
assert.doesNotMatch(model.drafts.grounded,/西门站|直达市图书馆/);
assert.ok(Object.isFrozen(model.answers) && Object.isFrozen(model.drafts));
console.log('Generative notices: 16 answer combinations, missing views and immutable fixtures checked.');
