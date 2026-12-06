'use strict';
const assert=require('node:assert/strict'),N=require('../math/high/assets/spatial-perpendicular-model');
const add=(a,b,t=1)=>a.map((v,i)=>v+t*b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],close=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
let pairs=0;
const dirs=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[1,1,1]];
for(const p of [[0,0,0],[.5,-.5,1],[1,2,-1],[-2,-3,4]])for(let i=0;i<dirs.length;i++)for(let j=i+1;j<dirs.length;j++){
 const u=dirs[i],v=dirs[j],l={a:add(p,u),d:u},m={a:add(p,v,-1),d:v},hit=N.uniqueIntersection(l,m);hit.forEach((x,k)=>close(x,p[k]));
 const off=cross(u,v);assert.equal(N.uniqueIntersection(l,{a:add(m.a,off),d:v}),null);assert.equal(N.uniqueIntersection(l,{a:add(l.a,off),d:u}),null);assert.equal(N.uniqueIntersection(l,{a:add(l.a,u,2),d:u.map(x=>-x)}),null);
 const alpha={a:p,n:u};assert.equal(N.perpendicularToPlane(l,alpha),true);assert.equal(N.perpendicularToPlane(m,alpha),false);assert.equal(N.perpendicularLines(l,m),dot(u,v)===0);
 const expectedCos=Math.abs(dot(u,v))/(Math.hypot(...u)*Math.hypot(...v));close(Math.cos(N.lineAngle(l,m)*Math.PI/180),expectedCos);assert.equal(N.lineAngle(l,{a:p,d:u.map(x=>-x)}),0);pairs++;
}
const fractional=N.uniqueIntersection({a:[0,0,0],d:[1,0,0]},{a:[0,1,0],d:[1,-3,0]});close(3*fractional[0],1);close(fractional[1],0);close(fractional[2],0);
for(const bad of [null,{a:[0,0,0],d:[0,0,0]}]){const l={a:[0,0,0],d:[1,0,0]};assert.equal(N.lineAngle(bad,l),null);assert.equal(N.perpendicularLines(bad,l),false);assert.equal(N.perpendicularToPlane(bad,{a:[0,0,0],n:[1,0,0]}),false);assert.equal(N.uniqueIntersection(bad,l),null);}
assert.equal(N.perpendicularToPlane({a:[0,0,0],d:[1,0,0]},{a:[0,0,0],n:[0,0,0]}),false);
assert.equal(pairs,60);console.log('Spatial perpendicular: 60 independent translated direction pairs and their skew/parallel/coincident controls, fractional intersection, exact zero/right angles and invalid directions passed.');
