const assert=require('node:assert/strict'),m=require('../science/assets/life-observation-model');
const expected={sunflower:['向日葵','plant',['leaves','stem','flower']],ginkgo:['银杏','plant',['fan-leaf','trunk','branches']],cat:['小猫','animal',['paws-four','tail','pointed-ears']],sparrow:['麻雀','animal',['paws-two','beak','feathers']]};
let combinations=0;
for(const s of m.specimens){const [name,group,features]=expected[s.id];assert.equal(s.name,name);assert.equal(s.group,group);assert.deepEqual(s.features,features);
 for(const candidate of ['',...Object.values(expected).map(v=>v[0])])for(const kind of ['', 'animal','plant'])for(let mask=0;mask<64;mask++){
  const chosen=s.options.filter((_,i)=>mask>>i&1),correct=candidate===name&&kind===group&&chosen.length===features.length&&features.every(v=>chosen.includes(v));
  assert.equal(m.checkDraft(s.id,{name:candidate,group:kind,features:chosen}).correct,correct);combinations++;
 }
 assert.equal(m.checkDraft(s.id,{name,group,features:[...features,features[0]]}).correct,false);
}
let state=m.create();assert.deepEqual(m.summarize(state),{firstChecked:0,firstCorrect:0,currentCorrect:0,canCompare:false,comparisonCorrect:false});
for(const [id,[name,group,features]] of Object.entries(expected)){
 let prior=state;state=m.check(state,id);assert.equal(prior.records[id].first,null);assert.equal(state.records[id].first.correct,false);
 for(const [f,v] of Object.entries({name,group,features,note:'我看到这些部位。'}))state=m.edit(state,id,f,v);
 state=m.check(state,id);assert.equal(state.records[id].first.correct,false);assert.equal(state.records[id].result.correct,true);
}
assert.deepEqual(m.summarize(state),{firstChecked:4,firstCorrect:0,currentCorrect:4,canCompare:true,comparisonCorrect:false});
for(const [key,value] of Object.entries({plantCommon:'leaves',animalCommon:'feet',catFeet:'4',birdFeet:'2',scope:'these-two-only'}))state=m.editComparison(state,key,value);
state=m.checkComparison(state);assert.equal(m.summarize(state).comparisonCorrect,true);
for(const bad of ['', 'bad','-1','4.0',' 4','04','1e0']){const wrong=m.checkComparison(m.editComparison(state,'catFeet',bad));assert.equal(wrong.comparison.result.correct,false);}
for(const field of ['name','group','features','note']){const values={name:'银杏',group:'animal',features:['leaves'],note:'再看一看。'},edited=m.edit(state,'sunflower',field,values[field]);assert.equal(m.summarize(edited).canCompare,false);assert.equal(m.summarize(edited).comparisonCorrect,false);assert.deepEqual(edited.comparison.draft,state.comparison.draft);assert.equal(edited.records.sunflower.first.correct,false);}
const reset=m.resetRecord(state,'cat');assert.equal(reset.records.cat.first.correct,false);assert.deepEqual(reset.records.cat.draft,{name:'',group:'',features:[],note:''});assert.equal(state.records.cat.result.correct,true);
assert.throws(()=>m.edit(state,'cat','features',['unknown-feature']),RangeError);assert.throws(()=>m.edit(state,'cat','note','a'.repeat(601)),TypeError);assert.throws(()=>m.check(state,'stone'),RangeError);assert.throws(()=>m.specimens.push({}),TypeError);
console.log(`Life observations: ${combinations} independent name/group/feature combinations, all four first/current records, comparison revocation, invalid counts and immutable drafts passed.`);
