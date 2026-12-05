const assert = require('node:assert/strict');
const model = require('../math/high/assets/exp-log-plot-model');
for (const base of [2, .5, 3, .8, 1+Number.EPSILON, Number.MIN_VALUE, Number.MAX_VALUE]) {
  for (const family of ['exp', 'log']) {
    const config=model.setup(family,base);
    const x=family==='exp' ? config.viewport.xMax/2 : .5;
    const expected=model.expectedY(family,base,x);
    const point={x,y:expected+.001,expected};
    const run=(a,b,reason='swap')=>model.checkInverse(family,base,point,String(a),String(b),reason);
    assert.equal(run(expected,x).status,'correct');
    assert.equal(run(expected,x,'same').status,'wrong');
    assert.equal(run(expected*1.1,x).status,'wrong');
    assert.equal(run('',x).status,'incomplete');
    assert.equal(run('Infinity',x).status,'invalid');
    const result=run(expected,x);
    assert.deepEqual(result.inverse,{x:expected,y:x});
  }
}
assert.equal(model.checkInverse('exp',1,null,'','','').status,'invalid');
assert.equal(model.checkInverse('exp',2,null,'','','').status,'incomplete');
assert.equal(model.checkInverse('log',2,{x:1,expected:0},'0','1','swap').status,'correct');
assert.equal(model.checkInverse('exp',2,{x:0,expected:1},'1','0','swap').status,'correct');
assert.equal(model.checkInverse('exp',2,{x:0,expected:1},'0','1','swap').status,'wrong');
console.log('Inverse point construction: growth/decay, both families, extreme bases, approximate source and invalid responses passed.');
