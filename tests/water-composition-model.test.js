const assert=require('node:assert/strict');
const model=require('../chemistry/middle/assets/water-composition-model');
const answers={'first-a':'12','first-b':'6','second-a':'8','second-b':'4',
  identity:'tests',ratio:'two',conclusion:'elements',missing:'no',evaporation:'physical'};
assert.equal(model.check(answers).ok,true);
assert.equal(model.check({...answers,'first-a':'12.0'}).ok,true);
for(const bad of ['',null,'1e1','12.5','-12','Infinity'])assert.equal(model.reading(bad),null);
let combinations=0;
function visit(i,values){
  if(i===model.questions.length){
    for(let mask=0;mask<16;mask++){
      const trial={...values};
      ['first-a','first-b','second-a','second-b'].forEach((id,j)=>{trial[id]=mask&(1<<j)?answers[id]:'0';});
      const r=model.check(trial);
      assert.equal(r.ok,Object.entries(answers).every(([key,value])=>trial[key]===value));
      assert.deepEqual(r.results.map(x=>x.correct),r.results.map(x=>trial[x.id]===answers[x.id]));
      combinations++;
    }
    return;
  }
  const q=model.questions[i];
  for(const value of [...Object.keys(q.options),''])visit(i+1,{...values,[q.id]:value});
}
visit(0,{});
assert.equal(combinations,16384);
console.log('Water composition: '+combinations+' reading and judgment combinations checked.');
