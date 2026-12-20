const assert=require('node:assert/strict');
const model=require('../ai/high/assets/classification-stump-model.js');
const expected={
  magnetic:{threshold:5,high:'steel',low:'plastic',train:8,validation:3,test:3},
  brightness:{threshold:2.5,high:'steel',low:'plastic',train:5,validation:2,test:2}
};
for(const feature of model.features){
  const rule=model.fit(feature),want=expected[feature];
  assert.deepEqual([rule.threshold,rule.high,rule.low],[want.threshold,want.high,want.low]);
  assert.equal(rule.trainingCorrect,want.train);
  for(const part of ['train','validation','test']){
    const score=model.evaluate(rule,model.sets[part]);
    assert.equal(score.correct,want[part]);assert.equal(score.total,model.sets[part].length);
  }
  // Check the chosen rule against an independently enumerated training error.
  const index=feature==='magnetic'?0:1,rows=model.sets.train;
  let best=0;
  for(let half=0;half<=22;half++)for(const high of ['steel','plastic']){
    const low=high==='steel'?'plastic':'steel',t=half/2;
    const count=rows.filter(r=>(r[index]>=t?high:low)===r[2]).length;
    best=Math.max(best,count);
  }
  assert.equal(rule.trainingCorrect,best);
}
assert.throws(()=>model.fit('unknown'));
assert.throws(()=>model.fit('magnetic',[]));
const train=[[1,4,'plastic'],[2,4,'plastic'],[8,4,'steel'],[9,4,'steel']];
assert.equal(model.fit('magnetic',train).threshold,5);
assert.equal(model.predict({feature:'magnetic',threshold:5,high:'steel',low:'plastic'},[5,0,'plastic']),'steel');
console.log('Classification stump training and independent evaluation checked.');
