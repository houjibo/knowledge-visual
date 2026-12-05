const assert=require('node:assert/strict');const m=require('../math/high/assets/bracket-bisection-model');
assert.equal(m.analyse('reciprocal','-1','1','.01').kind,'discontinuous');
assert.equal(m.analyse('reciprocal','1','2','.01').kind,'same');
assert.equal(m.analyse('square','-1','1','.01').kind,'same');
assert.equal(m.analyse('square','0','1','.01').root,0);
assert.equal(m.analyse('three','-1','1','.01').root,-1);
for(const args of [['sqrt2','','2','.01'],['sqrt2','2','1','.01'],['sqrt2','0','11','.01'],['sqrt2','0.123','2','.01'],['sqrt2','0','2','1e-10'],['sqrt2','0','2','Infinity']])assert.equal(m.analyse(...args).kind,'invalid');
const order=m.nodes.map(n=>n.id);assert.equal(m.checkFlow(order,'half','left').status,'correct');assert.equal(m.checkFlow([...order].reverse(),'half','left').status,'wrong');assert.equal(m.checkFlow(order,'residual','left').status,'wrong');assert.equal(m.checkFlow(order,'half','right').status,'wrong');
for(const [id,a,b,root]of [['sqrt2','1','2',Math.SQRT2],['cubic','1','2',1.5213797068045676],['cosine','0','1',.7390851332151607],['cubic','-10','10',1.5213797068045676]]){
 for(const epsilon of [.5,.05,1e-6]){
  const config=m.analyse(id,a,b,String(epsilon));assert.equal(config.kind,'opposite');let state=m.begin(config),steps=0;
  while(!state.done){
   const p=m.inspect(state),before=JSON.stringify(state);
   assert.equal(m.step(state,String(p.c+1),'positive',p.action).status,'wrong');assert.equal(JSON.stringify(state),before);
   assert.ok(root>=state.a&&root<=state.b);assert.ok(Math.abs(root-p.c)<=p.error+1e-12);
   const r=m.step(state,String(p.c),p.sign,p.action);assert.equal(r.status,'correct');
   if(!r.state.done)assert.ok(Math.abs((r.state.b-r.state.a)*2-(state.b-state.a))<1e-12);
   state=r.state;steps++;assert.ok(steps<=25);
  }
  assert.ok(state.error<=epsilon);assert.ok(Math.abs(root-state.root)<=state.error+1e-12);
 }
}
let exact=m.begin(m.analyse('three','-2','2','.01'));assert.equal(m.inspect(exact).action,'zero');assert.equal(m.step(exact,'0','zero','zero').state.root,0);
let s=m.begin(m.analyse('sqrt2','1','2','.5'));assert.equal(m.step(s,'1.5','positive','left').status,'wrong');assert.equal(m.step(s,'1.5','positive','precision').state.done,true);
console.log('Bisection brackets: continuity/endpoint/same-sign cases, flow, twelve complete solves, invariant/precision and rejected-step immutability passed.');
