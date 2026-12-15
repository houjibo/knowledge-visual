const assert=require('node:assert/strict');
const model=require('../physics/uni/assets/rolling-dynamics-model.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)),a+' != '+b);
let count=0;
for(const [shape,k] of [['cylinder',.5],['hoop',1]]) for(const angle of [15,30,45]) for(const mu of [.1,.25,.5]){
  const r=model.analyze(shape,angle,mu),s=Math.sin(angle*Math.PI/180),c=Math.cos(angle*Math.PI/180);
  const a=9.8*s/(1+k),f=3*(9.8*s-a),normal=3*9.8*c,possible=f<=mu*normal+1e-12;
  close(r.downhill,3*9.8*s);close(r.normal,normal);close(r.required,f);close(r.limit,mu*normal);
  assert.equal(r.canRoll,possible);
  if(possible){close(r.acceleration,a);close(r.angularAcceleration,a/.2);close(f*.2,k*3*.2**2*r.angularAcceleration);}
  else {assert.equal(r.acceleration,null);assert.equal(r.angularAcceleration,null);}
  for(const direction of ['','up','down','zero']) for(const condition of ['','yes','no']){
    const check=model.check(r,direction,condition);
    assert.equal(check.direction,direction==='up');
    assert.equal(check.condition,condition===(possible?'yes':'no'));
  }
  count++;
}
assert.equal(model.analyze('toString',30,.25),null);
assert.equal(model.analyze('cylinder',0,.25),null);
assert.equal(model.analyze('cylinder',30,-1),null);
assert.equal(model.check(null,'up','yes'),null);
console.log('Rolling dynamics: '+count+' force, torque and friction-limit cases passed.');
