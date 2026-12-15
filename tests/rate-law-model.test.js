const assert = require('node:assert/strict');
const m = require('../chemistry/uni/assets/rate-law-model.js');
assert.equal(m.experiments.length,4);
let candidates=0;
for (let a=0;a<=3;a++) for (let b=0;b<=3;b++) {
  const c=m.candidate(a,b);
  const independent=m.experiments.map(e=>e.rate/(Math.pow(e.a,a)*Math.pow(e.b,b)));
  assert.equal(c.consistent, independent.every(k=>Math.abs(k-independent[0])<1e-8));
  assert.equal(c.consistent,a===2&&b===1);
  if (!c.consistent) assert.equal(m.predict(a,b,0.3,0.1),null);
  candidates++;
}
assert.ok(m.close(m.candidate(2,1).k,20));
assert.ok(m.close(m.predict(2,1,0.3,0.1),0.18));
assert.equal(m.predict(2,1,-1,0.1),null);
assert.equal(m.candidate(-1,1),null);
assert.equal(m.candidate(1,4),null);
for (const bad of ['',null,[],{},'1e2','Infinity','-1','0x20']) assert.equal(m.numeric(bad),null);
assert.equal(m.check(1,1,'20','L2-mol-2-s-1','0.18'),'orders');
assert.equal(m.check(2,1,'','L2-mol-2-s-1','0.18'),'constant');
assert.equal(m.check(2,1,'20','s-1','0.18'),'units');
assert.equal(m.check(2,1,'20','L2-mol-2-s-1','0.2'),'prediction');
assert.equal(m.check(2,1,'20','L2-mol-2-s-1','.18'),'correct');
console.log('Rate laws: '+candidates+' integer-order candidates, units, prediction and invalid input checked.');
for (const [order,half,end] of [[0,0.5,0],[1,Math.exp(-0.5),Math.exp(-1)],[2,2/3,0.5]]) {
  assert.ok(m.close(m.integrated(order,0),1));
  assert.ok(m.close(m.integrated(order,5),half));
  assert.ok(m.close(m.integrated(order,10),end));
}
assert.equal(m.integrated(3,0),null);
assert.equal(m.integrated(0,11),null);
assert.equal(m.integrated(1,-1),null);
