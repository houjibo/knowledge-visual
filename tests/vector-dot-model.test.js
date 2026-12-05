const assert=require('node:assert/strict');const M=require('../math/high/assets/vector-dot-model');
const near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const initial=M.snapshot(30,0,2,2.5);near(initial.a.x,Math.sqrt(3));near(initial.a.y,1);near(initial.b.x,2.5);near(initial.dot,5*Math.sqrt(3)/2);near(initial.angle,30);assert.equal(M.format(initial.dot),'4.3301');
let count=0;
for(const a of [0,10,90,180,270,350,360])for(const b of [0,10,80,90,100,180,270,350,360])for(const ma of [.5,1,4])for(const mb of [.5,2.5,4]){
 const s=M.snapshot(a,b,ma,mb),d=Math.abs(a-b)%360,theta=Math.min(d,360-d);assert.equal(s.ok,true);near(s.angle,theta);const expected=ma*mb*Math.cos(theta*Math.PI/180);near(s.dot,expected);near(s.scalarProjection,mb*Math.cos(theta*Math.PI/180));
 // Geometric projection: its residual is perpendicular to a, and its length is |signed scalar|.
 near((s.b.x-s.projection.x)*s.a.x+(s.b.y-s.projection.y)*s.a.y,0);near(Math.hypot(s.projection.x,s.projection.y),Math.abs(s.scalarProjection));
 near(Math.cos(s.arcEnd),s.b.x/mb);near(-Math.sin(s.arcEnd),s.b.y/mb);assert.ok(Math.abs(s.arcEnd-s.arcStart)<=Math.PI+1e-12);
 const kind=theta===0?'same':theta===90?'perpendicular':theta===180?'opposite':theta<90?'acute':'obtuse';assert.equal(s.kind,kind);count++;
}
for(const mag of [.5,1,4]){const s=M.snapshot(0,80,mag,mag);assert.equal(s.kind,'acute');near(s.angle,80);}assert.equal(M.format(M.snapshot(0,80,.5,.5).dot),'0.0434');assert.equal(M.format(-0),'0');
for(const args of [[0,0,0,1],[0,0,1,0],[NaN,0,1,1],[0,Infinity,1,1],[0,0,1e300,1e300],[0,0,.1,1],[-1,0,1,1],[361,0,1,1]])assert.equal(M.snapshot(...args).ok,false);
console.log(`Vector dot model: ${count} independent polar/coordinate/angle/projection/arc cases plus source boundaries, scale and invalid windows passed.`);
