const assert=require('node:assert/strict'),{create,choose,summarize}=require('../chemistry/uni/assets/thermodynamics-quiz-model');
const key=[0,1,2,1,2,1];
function permutations(xs){return xs.length?xs.flatMap((v,i)=>permutations(xs.filter((_,j)=>i!==j)).map(t=>[v,...t])):[[]];}
const orders=permutations([0,1,2,3,4,5]);let trials=0;
for(let pattern=0;pattern<64;pattern++)for(const order of orders){
 const answers=key.map((a,i)=>(pattern>>i)&1?a:(a+1)%4),correct=answers.filter((a,i)=>a===key[i]).length;let state=create(key);
 for(let n=0;n<6;n++){const i=order[n],before=state;state=choose(state,i,answers[i]);assert.equal(before.first[i],null);assert.equal(summarize(state).answered,n+1);if(n<5)assert.equal(summarize(state).qualified,false);}
 assert.deepEqual(summarize(state),{answered:6,firstCorrect:correct,currentCorrect:correct,canSubmit:true,qualified:correct===6});
 for(const i of order){state=choose(state,i,key[i]);state=choose(state,i,key[i]);}
 assert.deepEqual(state.first,answers);assert.deepEqual(state.choices,key);assert.deepEqual(summarize(state),{answered:6,firstCorrect:correct,currentCorrect:6,canSubmit:true,qualified:true});
 for(const i of order){state=choose(state,i,(key[i]+2)%4);assert.equal(summarize(state).qualified,false);assert.equal(summarize(state).firstCorrect,correct);}
 trials++;
}
// Every wrong alternative preserves the first answer after revision.
for(let i=0;i<6;i++)for(let c=0;c<4;c++){let state=create(key);state=choose(state,i,c);for(let n=0;n<10;n++)state=choose(state,i,key[i]);assert.equal(state.first[i],c);assert.equal(summarize(state).answered,1);assert.equal(summarize(state).qualified,false);}
assert.deepEqual(summarize(create(key)),{answered:0,firstCorrect:0,currentCorrect:0,canSubmit:false,qualified:false});
for(const bad of [null,[],[0,1],[0,1,2,1,2,4],[0,1,2,1,2,NaN]])assert.throws(()=>create(bad),TypeError);
const state=create(key);for(const [i,c] of [[-1,0],[6,0],[.1,0],[0,-1],[0,4],[0,1.1]])assert.throws(()=>choose(state,i,c),RangeError);
assert.throws(()=>state.first.push(0),TypeError);assert.deepEqual(key,[0,1,2,1,2,1]);
console.log(`Thermodynamics quiz: ${trials} ordered first-correctness rounds, all alternatives, revisions, qualification revocation and repeated-answer boundaries passed.`);
