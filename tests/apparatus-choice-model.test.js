const assert=require('node:assert/strict');
const model=require('../chemistry/high/assets/apparatus-choice-model.js');
const {tasks,generators,collectors,check}=model;
assert.deepEqual(Object.keys(tasks),['carbon','peroxide','permanganate']);
assert.deepEqual([tasks.carbon.generator,tasks.peroxide.generator,tasks.permanganate.generator],['unheated','unheated','heated']);
assert.deepEqual([tasks.carbon.collector,tasks.peroxide.collector,tasks.permanganate.collector],['up','water','water']);
assert.equal(check('toString',{}),null);
assert.equal(check('carbon',null),null);
let n=0;
for(const [id,t] of Object.entries(tasks)){
  for(const generator of ['',...generators.map(x=>x.id),'unknown']){
    for(const collector of ['',...collectors.map(x=>x.id),'unknown']){
      for(const reason of ['',...t.reasons.map(x=>x.id),'unknown']){
        const r=check(id,{generator,collector,reason});
        const expected={generator:generator===t.generator,collector:collector===t.collector,reason:reason===t.reason};
        assert.equal(r.correct,Object.values(expected).every(Boolean));
        assert.deepEqual(r.fields.map(f=>f.correct),Object.values(expected));
        assert.equal(Boolean(r.explanation),r.correct);n++;
      }
    }
  }
}
console.log('Apparatus selection: '+n+' combinations checked.');
