const assert=require('node:assert/strict');const M=require('../math/high/assets/solid-geometry-model');
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function measure(s){let area=0,volume=0;for(const f of s.faces)for(let i=1;i<f.length-1;i++){const a=s.vertices[f[0]],b=s.vertices[f[i]],c=s.vertices[f[i+1]];area+=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;volume+=dot(a,cross(b,c))/6;}return{area,volume};}
function polygonArea(points){let sum=0;points.forEach((a,i)=>{const b=points[(i+1)%points.length];sum+=a[0]*b[1]-a[1]*b[0];});return Math.abs(sum)/2;}
function lengths(points){return points.map((p,i)=>Math.hypot(...sub(p,points[(i+1)%points.length]))).sort((a,b)=>a-b);}
let cases=0;
for(const B of [.5,1.3,2])for(const q of [.1,.5,.9])for(const h of [.5,1.5,3]){
 const p={B,q,h},before=JSON.stringify(p),s=M.compute('squareFrustum',p),b=B*q,f=s.frustum,measured=measure(s);cases++;
 assert.equal(JSON.stringify(p),before);assert.equal(s.vertices.length,8);assert.equal(s.faces.length,6);near(measured.area,s.area);near(measured.volume,s.volume);
 // Exact integration of the quadratic section area via Simpson's rule, independent of the implementation's volume expression.
 near(s.volume,h*(B*B+4*((B+b)/2)**2+b*b)/6);near(B/f.largeHeight,b/f.smallHeight);near(f.largeHeight-f.smallHeight,h);near(f.largeVolume-f.smallVolume,s.volume);
 near(s.slant,Math.hypot(...sub([0,-B/2,-h/2],[0,-b/2,h/2])));assert.ok(Math.hypot(...sub(s.vertices[0],s.vertices[4]))>s.slant);
 near(s.net.parts.reduce((sum,p)=>sum+polygonArea(p.points),0),s.area);near(polygonArea(s.net.parts[0].points),B*B);near(polygonArea(s.net.parts[5].points),b*b);
 const trueSides=lengths([s.vertices[0],s.vertices[1],s.vertices[5],s.vertices[4]]);for(const part of s.net.parts.slice(1,5))lengths(part.points).forEach((v,i)=>near(v,trueSides[i]));
 const north=s.net.parts[1].points,top=s.net.parts[5].points;assert.deepEqual(north.slice(2).slice().reverse(),top.slice(0,2));assert.ok(top.every(p=>p[1]<=-B/2-s.slant+1e-10));
 for(const name of ['front','side']){const v=s.views[name];near(v.bounds.maxX-v.bounds.minX,B);near(v.bounds.maxY-v.bounds.minY,h);assert.equal(v.points.length,4);}
 const topView=s.views.top;near(topView.bounds.maxX-topView.bounds.minX,B);assert.equal(topView.segments.length,8);for(let i=0;i<4;i++){assert.deepEqual(topView.segments[i][0],s.vertices[i].slice(0,2));assert.deepEqual(topView.segments[i][1],s.vertices[i+4].slice(0,2));}
}
const s=M.compute('squareFrustum');near(s.frustum.b,1);near(s.volume,7);near(s.area,5+3*Math.sqrt(37));near(s.slant,Math.sqrt(37)/2);near(s.frustum.largeHeight,6);near(s.frustum.smallHeight,3);
const answers={largeHeight:'6',smallHeight:'3',slant:(Math.sqrt(37)/2).toFixed(3),volume:'7',lateral:(3*Math.sqrt(37)).toFixed(3),area:(5+3*Math.sqrt(37)).toFixed(3),method:'difference',unit:'cubic'};
assert.equal(M.checkFrustum({},answers).passed,true);assert.equal(M.checkFrustum({}, {...answers,unit:'square'}).parts.unit,false);assert.equal(M.checkFrustum({}, {...answers,method:'average'}).parts.method,false);assert.equal(M.checkFrustum({}, {...answers,slant:'3'}).parts.slant,false);
for(const bad of ['', ' ', 'NaN','Infinity','0','-1','1e0','2abc'])assert.equal(M.checkFrustum({}, {...answers,volume:bad}).valid,false);
const changed={largeHeight:'5',smallHeight:'4.5',slant:Math.hypot(.5,.05).toFixed(3),volume:(.5*2.71/3).toFixed(3),lateral:(3.8*Math.hypot(.5,.05)).toFixed(3),area:(1.81+3.8*Math.hypot(.5,.05)).toFixed(3),method:'difference',unit:'cubic'};assert.equal(M.checkFrustum({B:1,q:.9,h:.5},changed).passed,true);assert.equal(M.checkFrustum({B:1,q:.9,h:.5},{...changed,smallHeight:'.5'}).parts.smallHeight,false);
assert.equal(M.checkFrustum({},{}).valid,false);for(const q of [0,1,Infinity,NaN])assert.throws(()=>M.compute('squareFrustum',{q}),RangeError);
console.log(`Square frustum: ${cases} three-parameter snapshots; independent triangulated area, signed volume, quadratic section integration, shared net edges, view axes and finite self-calculation feedback passed.`);
