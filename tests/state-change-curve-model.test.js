const assert = require('node:assert/strict');
const M = require('../physics/middle/assets/state-change-curve-model.js');
const oracle = {
 heat: {times:[0,2,5,10,16,18], temps:[-10,0,0,100,100,120], phases:['solid-warming','melting','liquid-warming','boiling','gas-warming']},
 cool: {times:[0,2,8,13,16,18], temps:[120,100,100,0,0,-10], phases:['gas-cooling','condensing','liquid-cooling','freezing','solid-cooling']}
};
for(const [mode,o] of Object.entries(oracle)) {
 for(let i=0;i<=1800;i++) {
  const t=i/100, boundary=o.times.findIndex(x=>x>t), k=boundary<0?4:boundary-1;
  const expected=o.temps[k]+(o.temps[k+1]-o.temps[k])*(t-o.times[k])/(o.times[k+1]-o.times[k]);
  const s=M.sample(mode,t);assert.ok(Math.abs(s.temperature-expected)<1e-9);assert.equal(s.phaseId,o.phases[k]);assert.equal(s.complete,t===18);
 }
 const explicit=mode==='heat'?[[.5,-7.5],[3.5,0],[7.5,50],[13,100],[17,110]]:[[.5,115],[5,100],[10.5,50],[14.5,0],[17,-5]];
 for(const [t,temp]of explicit)assert.equal(M.sample(mode,t).temperature,temp);
 let s=M.create(mode);assert.deepEqual(M.advance(s,1),s);assert.equal(s.time,0);
 for(let i=1;i<=5;i++){s=M.next(s);assert.equal(s.time,o.times[i]);assert.equal(s.playing,false);}
 assert.equal(M.next(s).time,18);
 assert.deepEqual(M.trace(mode,18).map(p=>[p.time,p.temperature]),o.times.map((t,i)=>[t,o.temps[i]]));
 const trace=M.trace(mode,9);assert.deepEqual(trace.filter(p=>p.time<9).map(p=>p.time),o.times.filter(t=>t<9));assert.equal(trace.at(-1).time,9);
 const playing=Object.freeze({...M.create(mode),playing:true});const full=M.advance(playing,100);assert.equal(full.time,18);assert.equal(full.playing,false);assert.equal(playing.time,0);
 let parts=playing;for(let i=0;i<30;i++)parts=M.advance(parts,.2);assert.ok(Math.abs(parts.time-M.advance(playing,6).time)<1e-10);
 assert.equal(M.advance({...playing,speed:3},2).time,6);assert.equal(M.advance({...playing,speed:.3},2).time,.6);
 const a=M.sample(mode,2);a.temperature=999;assert.equal(M.sample(mode,2).temperature,o.temps[1]);
}
for(const mode of ['bad',null,{},1]){assert.equal(M.create(mode),null);assert.equal(M.sample(mode,1),null);assert.equal(M.trace(mode,1),null);}
for(const t of [-1,19,NaN,Infinity,'2',null]){assert.equal(M.sample('heat',t),null);assert.equal(M.trace('heat',t),null);}
for(const bad of [null,{}, {...M.create(),time:-1},{...M.create(),speed:0},{...M.create(),speed:3.1},{...M.create(),playing:'yes'}]){assert.equal(M.advance(bad,1),null);assert.equal(M.next(bad),null);}
for(const elapsed of [-1,NaN,Infinity,'1'])assert.equal(M.advance({...M.create(),playing:true},elapsed),null);
console.log('State-change curve model: independent dense oracle, boundaries, traces, elapsed, immutability and invalid inputs passed');
