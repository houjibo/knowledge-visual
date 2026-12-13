'use strict';
const assert=require('node:assert/strict'),m=require('../ai/high/assets/classifier-prediction-model');
assert.deepEqual(m.questions,[{id:'q1',x:4,y:5,threshold:10},{id:'q2',x:5,y:5,threshold:10},{id:'q3',x:8,y:5,threshold:12}]);
const training=[[1,1],[2,3],[3,2],[4,4],[6,7],[7,6],[8,8],[9,7]];for(const q of m.questions)assert.ok(!training.some(([x,y])=>x===q.x&&y===q.y));
let scenes=0,grades=0;
for(let x=0;x<=10;x++)for(let y=0;y<=10;y++)for(let threshold=3;threshold<=18;threshold++){
 const sum=x+y,relation=sum<threshold?'lt':sum>threshold?'gt':'eq',category=sum<threshold?'A':'B';assert.deepEqual(m.classify(x,y,threshold),{sum,relation,category});scenes++;
 for(const r of ['lt','eq','gt'])for(const c of ['A','B'])for(const s of [sum,sum+1]){const a=m.grade({x,y,threshold},{sum:String(s),relation:r,category:c});assert.equal(a.complete,true);assert.equal(a.correct,s===sum&&r===relation&&c===category);grades++;}
}
for(const args of [[-1,2,10],[11,2,10],[1,11,10],[1,1,2],[1,1,19],['1',2,10],[NaN,1,10],[1,Infinity,10],[1.5,2,10]])assert.throws(()=>m.classify(...args));
for(const sum of ['', ' ', '1e1','abc',null])assert.equal(m.grade(m.questions[0],{sum,relation:'lt',category:'A'}).complete,false);
for(const sum of ['9','09','+9',' 9 ','9.0','009.00'])assert.equal(m.grade(m.questions[0],{sum,relation:'lt',category:'A'}).correct,true);
assert.equal(m.grade(m.questions[0],{sum:'9.5',relation:'lt',category:'A'}).complete,true);
assert.equal(m.grade(m.questions[0],{sum:'9.5',relation:'lt',category:'A'}).correct,false);
assert.equal(m.grade(m.questions[0],{sum:'9.000000000000000000001',relation:'lt',category:'A'}).correct,false);
let decimalWrong=m.create();for(const [k,v] of Object.entries({sum:'9.5',relation:'lt',category:'A'}))decimalWrong=m.edit(decimalWrong,'q1',k,v);decimalWrong=m.check(decimalWrong,'q1');assert.equal(decimalWrong.records[0].first.sum,'9.5');decimalWrong=m.edit(decimalWrong,'q1','sum','9.0');decimalWrong=m.check(decimalWrong,'q1');assert.equal(m.result(decimalWrong,'q1').correct,true);assert.equal(m.summary(decimalWrong).firstCorrect,0);
let s=m.create();const initial=JSON.stringify(s);let incomplete=m.check(s,'q1');assert.equal(incomplete.records[0].first,null);assert.equal(JSON.stringify(s),initial);
for(const [key,value] of Object.entries({sum:'9',relation:'lt',category:'B'}))s=m.edit(s,'q1',key,value);s=m.check(s,'q1');const wrong=s;s=m.edit(s,'q1','category','A');assert.equal(m.result(s,'q1').checked,false);s=m.check(s,'q1');assert.equal(m.result(s,'q1').correct,true);assert.equal(m.summary(s).firstCorrect,0);assert.equal(wrong.records[0].draft.category,'B');
for(const [id,answer] of [['q2',{sum:'10',relation:'eq',category:'B'}],['q3',{sum:'13',relation:'gt',category:'B'}]]){for(const [key,value] of Object.entries(answer))s=m.edit(s,id,key,value);s=m.check(s,id);}
assert.deepEqual(m.summary(s),{firstCorrect:2,currentCorrect:3,eligible:true,verified:false});const checked=s;s=m.verify(s);assert.equal(m.summary(s).verified,true);assert.equal(m.summary(m.check(s,'q1')).verified,true);assert.equal(m.summary(checked).verified,false);
s=m.edit(s,'q2','sum','11');assert.equal(m.summary(s).verified,false);assert.equal(m.summary(s).eligible,false);assert.equal(m.summary(m.verify(s)).verified,false);s=m.resetQuestion(s,'q2');assert.equal(s.records[1].first.sum,'10');assert.equal(s.records[1].draft.sum,'');
const forged=JSON.parse(JSON.stringify(checked));forged.records[0].draft.sum='99';forged.verified=true;assert.equal(m.summary(forged).verified,false);
assert.throws(()=>{checked.records[0].first.category='B';},TypeError);assert.throws(()=>m.edit(s,'bad','sum','9'));assert.throws(()=>m.edit(s,'q1','wrong','9'));assert.throws(()=>m.edit(s,'q1','sum',9));assert.deepEqual(m.summary(m.create()),{firstCorrect:0,currentCorrect:0,eligible:false,verified:false});
console.log('Classifier prediction:',scenes,'independent integer scenes,',grades,'sum/relation/class combinations; three new fixed points, first/correction, explicit verification, stale answers and immutable state passed.');
