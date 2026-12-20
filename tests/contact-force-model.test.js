const assert=require('node:assert/strict');
const m=require('../physics/uni/assets/contact-force-model.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
let n=0;
for(const angle of m.angles)for(const motion of ['rest','sliding']){
  const t=angle==='limit'?Math.atan(.5):angle*Math.PI/180;
  const r=m.solve(angle,motion),normal=20*Math.cos(t),down=20*Math.sin(t),max=.5*normal;
  close(r.normal,normal);close(r.down,down);close(r.maximum,max);
  if(motion==='rest'&&down<=max+1e-10){
    assert.equal(r.state,'static');close(r.friction,down);close(r.acceleration,0);
  }else{
    assert.equal(r.state,motion==='rest'?'starts':'kinetic');
    close(r.friction,.3*normal);close(2*r.acceleration,down-r.friction);
  }
  assert.equal(r.direction,r.friction<1e-10?'none':'up');
  assert.equal(r.accelerationDirection,Math.abs(r.acceleration)<1e-10?'zero':r.acceleration>0?'down':'up');
  n++;
}
assert.equal(m.solve('limit','rest').state,'static');
assert.equal(m.solve(30,'rest').state,'starts');
assert.equal(m.solve(15,'sliding').accelerationDirection,'up');
assert.throws(()=>m.solve(90,'rest'));
assert.throws(()=>m.solve(15,'unknown'));
console.log(`Contact force: ${n} static and sliding cases checked.`);
