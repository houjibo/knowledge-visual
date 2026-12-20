const {test}=require('node:test');
const assert=require('node:assert/strict');
const {lengthBetween}=require('../science/assets/observation-record-model.js');
test('whole centimetre ruler readings use the difference of endpoints',()=>{
  assert.equal(lengthBetween(0,8),8);
  assert.equal(lengthBetween(3,11),8);
  for(const [a,b] of [[4,4],[9,2],[-1,4],[2,31],[0.5,4],[NaN,3],[0,Infinity]])
    assert.equal(lengthBetween(a,b),null);
});
