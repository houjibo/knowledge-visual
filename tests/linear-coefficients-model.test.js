const assert = require('node:assert/strict');
const {contexts, checkNumber, evaluate} = require('../math/middle/assets/linear-coefficients-model.js');

for (const context of Object.values(contexts)) {
  assert.notEqual(context.points[0][0], context.points[1][0]);
  assert.notEqual(context.k, 0);
  for (const [x,y] of context.points) assert.deepEqual(evaluate(context,x), {k:context.k,b:context.b,y});
  assert.equal(evaluate(context,context.prediction).y, context.k * context.prediction + context.b);
  for (const x of [context.domain[0]-1,context.domain[1]+1,NaN,Infinity]) assert.equal(evaluate(context,x),null);
  assert.ok(evaluate(context,context.domain[0]));
  assert.ok(evaluate(context,context.domain[1]));
}
for (const [raw,expected,result] of [
  ['','0','empty'],['  ','0','empty'],['−２',-2,'correct'],['+3.00',3,'correct'],
  ['2.00000000000000001',2,'incorrect'],['12',12,'correct'],['0',0,'correct'],['-2',2,'incorrect'],['2x',2,'format'],
  ['1/2',.5,'format'],['Infinity',0,'format'],['1e2',100,'format'],['9'.repeat(41),9,'format'],
]) assert.equal(checkNumber(raw,Number(expected)),result);
console.log('Linear coefficients: two contexts, points, boundaries and input formats checked.');
