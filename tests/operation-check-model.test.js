const assert = require('node:assert/strict');
const model = require('../math/topics/intro-to-division/operation-check-model');
const expected = [
  ['+',13,'−',13,8,5], ['÷',4,'×',4,3,12], ['−',9,'+',9,6,15], ['×',12,'÷',12,3,4],
  ['−',4,'+',4,5,9], ['÷',4,'×',4,5,20], ['+',13,'−',13,7,6], ['×',20,'÷',20,4,5]
];
assert.equal(model.problems.length, expected.length);
for (const [i,[op,result,inverseOp,left,right,checked]] of expected.entries()) {
  const p = model.problems[i], answer = {op,result,inverseOp,left,right,checked};
  assert.equal(model.evaluate(p,answer).correct,true,p.id);
  assert.equal(model.evaluate(p,{...answer,result:result+1}).correct,false);
  assert.equal(model.evaluate(p,{...answer,op:op==='+'?'−':'+'}).operation,false);
  assert.equal(model.evaluate(p,{...answer,checked:checked+1}).inverse,false);
  for (const value of [NaN,-1,1.5,101])
    assert.equal(model.evaluate(p,{...answer,left:value}).valid,false);
  const solution = model.solution(p);
  for (const [inverseOp,left,right,checked] of solution.inverse) {
    assert.equal(model.calculate(left,inverseOp,right),checked);
    assert.equal(model.evaluate(p,{op,result,inverseOp,left,right,checked}).correct,true);
  }
}
assert.ok(Number.isNaN(model.calculate(4,'÷',0)));
console.log('Operation choice: eight contexts, inverse alternatives and invalid inputs checked.');
