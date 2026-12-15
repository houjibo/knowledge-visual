const assert=require('node:assert/strict');
const {cases,counts,checkCount,check}=require('../chemistry/middle/assets/reaction-composition-model.js');
for(const [key,c] of Object.entries(cases)){
  const expected=key==='water'?[2,1]:[1,2];
  assert.deepEqual(counts(c),expected);
  assert.equal(check(c,expected,c.formula,'atoms'),'correct');
  assert.equal(check(c,['',expected[1]],c.formula,'atoms'),'count-0-empty');
  assert.equal(check(c,[expected[0],99],c.formula,'atoms'),'count-1-incorrect');
  assert.equal(check(c,expected,c.choices[0]===c.formula?c.choices[1]:c.choices[0],'atoms'),'formula');
  assert.equal(check(c,expected,c.formula,'mass'),'reason');
}
for(const [raw,status] of [['','empty'],['２','correct'],['2.0','format'],['-2','format'],['22','incorrect']])
  assert.equal(checkCount(raw,2),status);
assert.equal(counts({elements:['H'],reactantCounts:[3],coefficient:2}),null);
assert.equal(counts({elements:['H'],reactantCounts:[2],coefficient:0}),null);
console.log('Reaction composition: atom counts, coefficients, formula choices and input boundaries checked.');
