const assert=require('node:assert/strict');
const {tasks,plans,check}=require('../chemistry/high/assets/property-evidence-model.js');
assert.deepEqual(Object.keys(tasks),['carbonate','chloride','dilution']);
assert.equal(tasks.carbonate.records[0][2],tasks.carbonate.records[1][2]);
assert.notEqual(tasks.carbonate.records[0][1],tasks.carbonate.records[1][1]);
assert.equal(tasks.dilution.records.length,1);
assert.equal(check('toString','plan',{}),null);
assert.equal(check('carbonate','other',{}),null);
assert.equal(check('carbonate','plan',null),null);
let n=0;
for(const [id,t] of Object.entries(tasks)){
  for(const prediction of ['',...t.prediction.map(x=>x.id),'unknown']){
    for(const plan of ['',...plans.map(x=>x.id),'unknown']){
      const r=check(id,'plan',{prediction,plan});
      assert.equal(r.correct,prediction===t.predictionAnswer&&plan===t.planAnswer);
      assert.deepEqual(r.fields.map(f=>f.correct),[prediction===t.predictionAnswer,plan===t.planAnswer]);n++;
    }
  }
  for(const conclusion of ['',...t.conclusions.map(x=>x.id),'unknown']){
    assert.equal(check(id,'conclusion',{conclusion}).correct,conclusion===t.conclusionAnswer);n++;
  }
}
console.log('Chemical property evidence: '+n+' prediction, plan and conclusion combinations checked.');
