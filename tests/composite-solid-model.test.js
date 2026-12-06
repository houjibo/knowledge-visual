const assert = require('node:assert/strict');
const M = require('../math/high/assets/solid-geometry-model');
const near = (a,b,t=1e-8) => assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const sub = (a,b) => a.map((v,i)=>v-b[i]);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot = (a,b) => a.reduce((sum,v,i)=>sum+v*b[i],0);
function measures(s) {
  let area=0,volume=0;
  for(const face of s.faces)for(let i=1;i<face.length-1;i++){
    const [a,b,c]=[s.vertices[face[0]],s.vertices[face[i]],s.vertices[face[i+1]]];
    area+=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;volume+=dot(a,cross(b,c))/6;
  }
  return {area,volume};
}
let snapshots=0,projected=0;
for(const r of [.3,.8,1.2])for(const hc of [.5,1,1.5])for(const hk of [.5,1,1.5]){
  const params={r,hc,hk},before=JSON.stringify(params),s=M.compute('compositeSilo',params),f=s.composite,N=32;
  snapshots++;assert.equal(JSON.stringify(params),before);assert.equal(s.vertices.length,65);assert.equal(s.faces.length,65);near(f.jointZ,(hc-hk)/2);
  near(s.volume,Math.PI*r*r*hc+hk*Math.PI*(r*r+4*(r/2)**2)/6);
  const measured=measures(s);near(measured.volume/s.volume,N*Math.sin(2*Math.PI/N)/(2*Math.PI));assert.ok(measured.area/s.area>.99&&measured.area<=s.area);
  const exactPolygonArea=N*r*Math.sin(Math.PI/N)*(2*hc+Math.hypot(hk,r*Math.cos(Math.PI/N)))+N*r*r*Math.sin(2*Math.PI/N)/2;near(measured.area,exactPolygonArea);
  const edges=new Map();
  for(const [index,face] of s.faces.entries()){
    const [a,b,c]=face.slice(0,3).map(i=>s.vertices[i]),normal=cross(sub(b,a),sub(c,a)),center=face.reduce((p,k)=>p.map((v,i)=>v+s.vertices[k][i]/face.length),[0,0,0]);
    assert.ok(dot(normal,center)>0);assert.ok(!face.every(i=>Math.abs(s.vertices[i][2]-f.jointZ)<1e-10));
    for(let j=0;j<face.length;j++){
      const a=face[j],b=face[(j+1)%face.length],key=[a,b].sort((x,y)=>x-y).join(','),e=edges.get(key)||{count:0,balance:0,kinds:[]};e.count++;e.balance+=a<b?1:-1;e.kinds.push(f.faceKinds[index]);edges.set(key,e);
    }
  }
  assert.equal(edges.size,128);assert.equal(s.vertices.length-edges.size+s.faces.length,2);
  for(const e of edges.values()){assert.equal(e.count,2);assert.equal(e.balance,0);}
  const joint=[...edges].filter(([key])=>key.split(',').map(Number).every(i=>Math.abs(s.vertices[i][2]-f.jointZ)<1e-10));assert.equal(joint.length,N);for(const [,edge]of joint)assert.deepEqual(edge.kinds.slice().sort(),['body','roof']);
  assert.equal(s.net.parts.length,3);const [body,roof,bottom]=s.net.parts;near(body.points[1][0]-body.points[0][0],2*Math.PI*r);near(roof.r*roof.angle,2*Math.PI*r);near(bottom.r,r);
  near(2*Math.PI*r*hc+roof.r**2*roof.angle/2+Math.PI*bottom.r**2,s.area);
  const boxes=s.net.parts.map(M.bounds);assert.ok(boxes[1].minX>boxes[0].maxX);assert.ok(boxes[1].minX>boxes[2].maxX);assert.ok(boxes[2].minY>boxes[0].maxY);
  for(const view of [s.views.front,s.views.side]){near(view.bounds.maxX-view.bounds.minX,2*r);near(view.bounds.maxY-view.bounds.minY,hc+hk);assert.equal(view.points.length,5);assert.deepEqual(view.segments,[[[-r,f.jointZ],[r,f.jointZ]]]);}
  near(s.views.top.r,r);assert.deepEqual(s.views.top.apexPoint,[0,0]);near(f.capacityML,s.volume*1000);near(f.areaCM2,s.area*100);
  for(const rx of [-Math.PI/2,-.8,0,.8,Math.PI/2])for(const ry of [-Math.PI,-.55,0,.55,Math.PI,Math.PI-.55])for(const [x,y,z]of s.vertices){
    const X=x*Math.cos(ry)+z*Math.sin(ry),Z=-x*Math.sin(ry)+z*Math.cos(ry),Y=y*Math.cos(rx)-Z*Math.sin(rx),ZZ=y*Math.sin(rx)+Z*Math.cos(rx),px=360+600*X/(ZZ+6),py=300-600*Y/(ZZ+6);assert.ok(px>=40&&px<=680&&py>=40&&py<=560);projected++;
  }
}
const answers={capacity:((4000/3)*Math.PI).toFixed(3),area:((300+100*Math.sqrt(2))*Math.PI).toFixed(3),structure:'cylinder-cone',radius:'shared',volumeMethod:'nonoverlap',dimensions:'inner',volumeUnit:'mL',areaUnit:'cm2',assumption:'thin-wall',body:true,roof:true,bottom:true,joint:false};
assert.equal(M.checkComposite({},answers).passed,true);
for(const [key,value]of Object.entries({structure:'cylinder-sphere',radius:'independent',volumeMethod:'total-cylinder',dimensions:'outer',volumeUnit:'cm2',areaUnit:'cm3',assumption:'exact',body:false,roof:false,bottom:false,joint:true,capacity:'6.283',area:((500+100*Math.sqrt(2))*Math.PI).toFixed(3)}))assert.equal(M.checkComposite({},{...answers,[key]:value}).parts[key],false);
const changed={...answers,capacity:((3200/3)*Math.PI).toFixed(3),area:((304+8*Math.sqrt(89))*Math.PI).toFixed(3)};assert.equal(M.checkComposite({r:.8,hc:1.5,hk:.5},changed).passed,true);
for(const bad of ['', ' ', 'NaN','Infinity','0','-1','1e3','2abc'])assert.equal(M.checkComposite({},{...answers,capacity:bad}).valid,false);
for(const key of Object.keys(M.compositeFields))assert.equal(M.checkComposite({},{...answers,[key]:''}).valid,false);
for(const key of Object.keys(M.compositeSurfaces))assert.equal(M.checkComposite({},{...answers,[key]:'true'}).valid,false);
for(const key of ['r','hc','hk'])for(const bad of [0,Infinity,NaN])assert.throws(()=>M.compute('compositeSilo',{[key]:bad}),RangeError);
console.log(`Composite silo: ${snapshots} snapshots, independent section integration/mesh measures, manifold/joint topology, outward faces, net areas/perimeters, finite feedback and ${projected} projected vertices passed.`);
