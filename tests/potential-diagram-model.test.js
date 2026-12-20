const assert=require('node:assert/strict'),m=require('../physics/uni/assets/potential-diagram-model');
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t, a+' vs '+b);
for(let i=-50;i<=120;i++){
 const x=i/100,h=1e-5;
 near(m.force(x),-(m.potential(x+h)-m.potential(x-h))/(2*h),1e-7);
}
near(m.force(0),0);near(m.force(2/3),0);near(m.potential(2/3),4);
assert.ok(m.force(-.1)>0&&m.force(.1)<0);
assert.ok(m.force(.6)<0&&m.force(.7)>0);
for(const e of m.energies){
 const r=m.analyze(e);
 for(const x of r.roots)near(m.potential(x),e);
 assert.equal(r.roots.length,e===0||e===4?2:e<4?3:1);
}
assert.equal(m.sample(.5,0).allowed,false);
assert.equal(m.sample(1,0).allowed,true);
assert.equal(m.sample(2/3,4).direction,'zero');
assert.equal(m.analyze(NaN).ok,false);
assert.equal(m.sample(2,0).ok,false);
console.log('Potential diagram model checked.');
