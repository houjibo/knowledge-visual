const assert=require('node:assert/strict');
const M=require('../ai/uni/assets/learning-types-model');
const expected=[['ai','search'],['ml','fit'],['deep','layers'],['none','arithmetic'],['unknown','missing'],['deep','pretrained']];
const types=['ai','ml','deep','none','unknown'],reasons=['search','fit','layers','arithmetic','missing','pretrained'];
let combinations=0;
for(let i=0;i<expected.length;i++)for(const type of types)for(const reason of reasons){
  const [t,r]=expected[i],result=M.check(i,type,reason);
  assert.equal(result.typeCorrect,type===t);assert.equal(result.reasonCorrect,reason===r);combinations++;
}
for(const index of [-1,6,.5,'0'])assert.throws(()=>M.item(index),RangeError);
console.log('Learning types: '+combinations+' category and evidence combinations checked.');
