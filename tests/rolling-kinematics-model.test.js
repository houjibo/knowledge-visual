const assert = require('node:assert/strict');
const {calculate}=require('../physics/uni/assets/rolling-kinematics-model.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9, a+' ≠ '+b);
for(const radius of [.5,.75,1,1.25,1.5]) for(const angularSpeed of [0,.5,2,4])
  for(const speed of [0,.5,2,6]) for(const time of [0,.25,1,2]) for(const mode of ['rolling','independent']){
    const input={radius,angularSpeed,speed,time,mode}, s=calculate(input);
    const v=mode==='rolling'?radius*angularSpeed:speed;
    near(s.velocity,v); near(s.angle,angularSpeed*time);
    near(s.displacement,v*time); near(s.arc,radius*angularSpeed*time);
    near(s.contactVelocity,v-radius*angularSpeed); near(s.topVelocity,v+radius*angularSpeed);
    assert.equal(s.slips,Math.abs(v-radius*angularSpeed)>1e-9);
    near((s.markedX-s.displacement)**2+(s.markedY-radius)**2,radius**2);
    assert.deepEqual(input,{radius,angularSpeed,speed,time,mode});
    if(mode==='rolling') {near(s.displacement,s.arc);near(s.contactVelocity,0);}
  }
const valid={radius:1,angularSpeed:2,speed:3,time:1,mode:'independent'};
for(const change of [{radius:0},{angularSpeed:5},{speed:-1},{time:3},{time:NaN},{mode:'other'}])
  assert.equal(calculate({...valid,...change}),null);
assert.equal(calculate({...valid,speed:3}).slips,true);
near(calculate({...valid,speed:1}).contactVelocity,-1);
near(calculate({...valid,speed:3}).contactVelocity,1);
console.log('Rolling kinematics: 640 bounded states, geometry, velocity and invalid inputs checked.');
