const assert=require('node:assert/strict');
const {describe}=require('../physics/uni/assets/kinematics-model');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} versus ${b}`);
let straight=0,projectiles=0;
for(let iv=2;iv<=20;iv++) for(let ia=-20;ia<=20;ia++) for(const kind of ['uniform','accel']) {
  const v=iv/2,a=kind==='uniform'?0:ia/10;
  for(let step=0;step<=10;step++) {
    const t=step/2, state=describe(kind,v,ia/10,step/10);
    near(state.time,t);near(state.x,v*t+a*t*t/2);near(state.vx,v+a*t);near(state.y,0);near(state.vy,0);near(state.ax,a);near(state.ay,0);
    for(const sample of state.path) {
      near(sample.x,v*sample.t+a*sample.t*sample.t/2);near(sample.vx,v+a*sample.t);
      assert.ok(sample.x>=state.xAxis.min-1e-9&&sample.x<=state.xAxis.max+1e-9);
      assert.ok(sample.vx>=state.velocityAxis.min-1e-9&&sample.vx<=state.velocityAxis.max+1e-9);
    }
    if(a&&-v/a>0&&-v/a<5) {
      const extremum=-(v*v)/(2*a);assert.ok(extremum>=state.xAxis.min-1e-9&&extremum<=state.xAxis.max+1e-9);
    }
    straight++;
  }
}
for(let iv=2;iv<=20;iv++) for(let step=0;step<=10;step++) {
  const v=iv/2,f=step/10,T=Math.SQRT2*v/9.8,t=f*T,state=describe('projectile',v,1.7,f);
  near(state.duration,T);near(state.time,t);near(state.x,v*t/Math.SQRT2);near(state.y,v*t/Math.SQRT2-4.9*t*t);
  near(state.vx,v/Math.SQRT2);near(state.vy,v/Math.SQRT2-9.8*t);near(state.ax,0);near(state.ay,-9.8);
  for(const point of state.path) {assert.ok(point.y>=0&&point.y<=state.yAxis.max+1e-9);assert.ok(point.x>=0&&point.x<=state.xAxis.max+1e-9);}
  near(describe('projectile',v,-1,0).vx,describe('projectile',v,2,1).vx);
  near(describe('projectile',v,0,.5).vy,0);near(describe('projectile',v,0,1).y,0);
  near(describe('projectile',v,0,1).x,v*v/9.8);projectiles++;
}
near(describe('accel',1,-2,.44).x,-2.64);near(describe('accel',1,-2,.44).vx,-3.4);
near(describe('uniform',10,-2,.44).x,22);
assert.throws(()=>describe('other',3,0,0),RangeError);
for(const args of [[0,0,0],[11,0,0],[3,-2.1,0],[3,2.1,0],[3,0,-.01],[3,0,1.01]]) assert.throws(()=>describe('uniform',...args),RangeError);
for(const args of [[NaN,0,0],[3,Infinity,0],[3,0,NaN]]) assert.throws(()=>describe('accel',...args),TypeError);
console.log(`University kinematics: ${straight} signed straight-line states and ${projectiles} projectile states, analytic extrema, flight endpoints and invalid domains passed.`);
