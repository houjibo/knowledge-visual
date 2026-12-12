const assert=require('node:assert/strict');
const {create,choose,summarize}=require('../physics/uni/assets/mechanics-quiz-model');
const key=[2,2,2,1,1];
function permutations(values) {return values.length?values.flatMap((v,i)=>permutations(values.filter((_,j)=>j!==i)).map(tail=>[v,...tail])):[[]];}
const orders=permutations([0,1,2,3,4]);let trials=0;
for(let encoded=0;encoded<1024;encoded++) {
  const answers=key.map((_,i)=>(encoded>>(2*i))&3),expected=answers.filter((answer,i)=>answer===key[i]).length;
  for(const order of orders) {
    let state=create(key);
    for(let count=0;count<5;count++) {
      const index=order[count],prior=state;state=choose(state,index,answers[index]);
      assert.equal(prior.first[index],null);assert.equal(summarize(state).answered,count+1);
      if(count<4) assert.equal(summarize(state).qualified,false);
    }
    assert.deepEqual(summarize(state),{answered:5,correct:expected,canSubmit:true,qualified:expected>=3});
    for(const index of order) {state=choose(state,index,key[index]);state=choose(state,index,key[index]);}
    assert.equal(summarize(state).correct,expected);assert.deepEqual(state.first,answers);assert.deepEqual(state.choices,key);trials++;
  }
}
let one=create(key);for(let i=0;i<20;i++)one=choose(one,0,2);
assert.deepEqual(summarize(one),{answered:1,correct:1,canSubmit:false,qualified:false});
assert.deepEqual(summarize(create(key)),{answered:0,correct:0,canSubmit:false,qualified:false});
assert.deepEqual(key,[2,2,2,1,1]);
for(const invalid of [[],[1,2],null,[0,1,2,3,4],[0,1,2,3,NaN]])assert.throws(()=>create(invalid),TypeError);
for(const [question,choice] of [[-1,0],[5,0],[.5,1],[0,-1],[0,4],[0,1.5]])assert.throws(()=>choose(one,question,choice),RangeError);
console.log(`Mechanics quiz: ${trials} ordered rounds covering all 1024 first-answer patterns, revisions, repeat credit and qualification boundaries passed.`);
