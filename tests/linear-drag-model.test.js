const assert=require('node:assert/strict');
const model=require('../physics/uni/assets/linear-drag-model');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,a+' != '+b);
for(const m of [0.2,0.4])for(const n of [1,2,4]){
  const r=model.solve(m,n);
  close(r.t,n*m/r.C);
  close(r.ax,-r.C*r.vx/m);close(r.ay,r.g-r.C*r.vy/m);
  close(r.vx/r.u+ r.vy/r.terminalY,1);
  close(r.C*r.terminalY,m*r.g);assert.equal(r.terminalX,0);
  assert.ok(r.vx>0&&r.vy>0&&r.ax<0&&r.ay>0);
}
for(const args of [[0,1],[0.2,0],[0.4,3],[NaN,1]])assert.throws(()=>model.solve(...args),RangeError);
console.log('Linear drag model passed.');
