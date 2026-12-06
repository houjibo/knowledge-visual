const assert=require('node:assert/strict');const M=require('../math/high/assets/solid-geometry-model');const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function meshMeasures(s){let area=0,volume=0;for(const f of s.faces)for(let i=1;i<f.length-1;i++){const [a,b,c]=[s.vertices[f[0]],s.vertices[f[i]],s.vertices[f[i+1]]];area+=Math.hypot(...cross(sub(b,a),sub(c,a)))/2;volume+=dot(a,cross(b,c))/6;}return{area,volume};}
function partArea(p){if(p.kind==='circle')return Math.PI*p.r*p.r;if(p.kind==='annular-sector')return (p.r*p.r-p.innerR*p.innerR)*p.angle/2;if(p.kind==='sector')return p.r*p.r*p.angle/2;let sum=0;for(let i=0;i<p.points.length;i++){const a=p.points[i],b=p.points[(i+1)%p.points.length];sum+=a[0]*b[1]-a[1]*b[0];}return Math.abs(sum)/2;}
for(const [key,p,area,volume]of [['prism',{a:1,h:2},6+Math.sqrt(3)/2,Math.sqrt(3)/2],['pyramid',{a:2,h:Math.sqrt(3)},12,4*Math.sqrt(3)/3],['cylinder',{r:1,h:2},6*Math.PI,2*Math.PI],['cone',{r:1,h:Math.sqrt(3)},3*Math.PI,Math.PI*Math.sqrt(3)/3],['sphere',{r:1},4*Math.PI,4*Math.PI/3]]){const s=M.compute(key,p);near(s.area,area);near(s.volume,volume);}
let snapshots=0,projected=0;
for(const [key,def]of Object.entries(M.definitions)){
 const first=def.params[0],second=def.params[1];
 for(const x of [first.min,first.value,first.max])for(const y of second?[second.min,second.value,second.max]:[null]){
  const params={[first.key]:x,...(second?{[second.key]:y}:{})};const before=JSON.stringify(params);const s=M.compute(key,params);snapshots++;assert.equal(JSON.stringify(params),before);assert.ok(s.vertices.every(v=>v.every(Number.isFinite)));assert.ok(s.faces.every(f=>f.every(i=>Number.isInteger(i)&&i>=0&&i<s.vertices.length)));
  const measured=meshMeasures(s);if(key==='prism'||key==='pyramid'){near(measured.area,s.area);near(measured.volume,s.volume);}else{assert.ok(measured.area/s.area>.97&&measured.area<=s.area+1e-9);assert.ok(measured.volume/s.volume>.97&&measured.volume<=s.volume+1e-9);}
  const front=s.views.front.bounds,side=s.views.side.bounds,top=s.views.top.bounds;near(front.maxY-front.minY,key==='sphere'?2*x:s.params.h);near(side.maxY-side.minY,front.maxY-front.minY);near(front.maxX-front.minX,top.maxX-top.minX);near(side.maxX-side.minX,top.maxY-top.minY);
  if(key==='prism'){near(top.maxX-top.minX,x);near(top.maxY-top.minY,Math.sqrt(3)*x/2);for(const [i,j]of [[0,1],[1,2],[2,0]])near(Math.hypot(...sub(s.vertices[i],s.vertices[j])),x);}
  if(key!=='sphere'){near(s.net.parts.reduce((sum,p)=>sum+partArea(p),0),s.area);for(const part of s.net.parts){const b=M.bounds(part);assert.ok(b.minX>=s.net.bounds.minX-1e-9&&b.maxX<=s.net.bounds.maxX+1e-9&&b.minY>=s.net.bounds.minY-1e-9&&b.maxY<=s.net.bounds.maxY+1e-9);if(part.kind==='sector')near(part.r*part.angle,2*Math.PI*s.params.r);}}else assert.equal(s.net.parts.length,0);
  // Independent camera transform and perspective at the full parameter window, before user magnification.
  for(const rx of [-Math.PI/2,-.8,0,.8,Math.PI/2])for(const ry of [-Math.PI,-.55,0,.55,Math.PI])for(const [x,y,z]of s.vertices){const X=x*Math.cos(ry)+z*Math.sin(ry),Y=y,Z=-x*Math.sin(ry)+z*Math.cos(ry);const yy=Y*Math.cos(rx)-Z*Math.sin(rx),zz=Y*Math.sin(rx)+Z*Math.cos(rx);const px=360+600*X/(zz+6),py=300-600*yy/(zz+6);assert.ok(px>=40&&px<=680&&py>=40&&py<=560);projected++;}
 }
}
const old=M.compute('prism',{a:1.2,h:1.6}),serialized=JSON.stringify(old);const tall=M.compute('prism',{a:1.2,h:3});assert.notDeepEqual(old.vertices,tall.vertices);assert.equal(JSON.stringify(old),serialized);near(tall.volume/old.volume,3/1.6);
for(const key of Object.keys(M.definitions)){assert.throws(()=>M.compute(key,{[M.definitions[key].params[0].key]:0}),RangeError);assert.throws(()=>M.compute(key,{[M.definitions[key].params[0].key]:Infinity}),RangeError);}assert.throws(()=>M.compute('toString'),RangeError);
console.log(`Solid geometry: ${snapshots} boundary/default snapshots; independent polygon/triple-product mesh measures, net areas/arc lengths, view axes and ${projected} projected vertices passed.`);
