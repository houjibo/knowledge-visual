const assert=require('node:assert/strict');
const model=require('../chemistry/high/assets/inquiry-design-model.js');
const {trials,tasks}=model;
const byId=Object.fromEntries(trials.map(t=>[t.id,t]));
for(const [id,variable,pair] of [['temperature','temperature','AB'],['size','size','AD']]){
  const [a,b]=[...pair].map(x=>byId[x]);
  assert.notEqual(a[variable],b[variable]);
  for(const k of ['temperature','size','mass','water','stirring'].filter(k=>k!==variable))
    assert.equal(a[k],b[k],id+' must control '+k);
  assert.ok(a.seconds>b.seconds);
}
assert.deepEqual(trials.map(t=>t.seconds),[60,35,18,30]);
let combinations=0;
for(const [id,task] of Object.entries(tasks)){
  function visit(i,answers){
    if(i===task.fields.length){
      const r=model.check(id,answers);
      const expected=task.fields.every(f=>answers[f.id]===f.answer);
      assert.equal(r.correct,expected);
      assert.equal(Boolean(r.explanation),expected);
      assert.equal(r.fields.filter(f=>f.correct).length,task.fields.filter(f=>answers[f.id]===f.answer).length);
      combinations++;return;
    }
    const f=task.fields[i];
    for(const choice of ['',...f.options.map(o=>o.id),'unknown']) visit(i+1,{...answers,[f.id]:choice});
  }
  visit(0,{});
}
assert.equal(model.check('toString',{}),null);
assert.equal(model.check('salt',null),null);
assert.equal(model.check('salt',{first:'filter',second:'evaporate',reason:'solubility'}).correct,true);
assert.equal(model.check('water',{method:'distill',reason:'volatile'}).correct,true);
console.log('Chemical inquiry: '+combinations+' answer combinations and controlled comparisons passed.');
