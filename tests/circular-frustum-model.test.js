const assert = require('node:assert/strict');
const M = require('../math/high/assets/solid-geometry-model');
const near = (a, b, t = 1e-8) => assert.ok(Math.abs(a - b) <= t, `${a} != ${b}`);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
function measures(s) {
  let area = 0, volume = 0;
  for (const f of s.faces) for (let i = 1; i < f.length - 1; i++) {
    const [a,b,c] = [s.vertices[f[0]], s.vertices[f[i]], s.vertices[f[i+1]]];
    area += Math.hypot(...cross(sub(b,a), sub(c,a))) / 2;
    volume += a.reduce((sum,v,j) => sum+v*cross(b,c)[j],0) / 6;
  }
  return {area, volume};
}
let cases = 0, points = 0;
for (const R of [.5,1,1.5]) for (const q of [.1,.5,.9]) for (const h of [.5,1.5,3]) {
  const r = R*q, params = {R,q,h}, before = JSON.stringify(params);
  const closed = M.compute('circularFrustum',params), open = M.compute('circularFrustum',params,{openTop:true});
  cases += 2; assert.equal(JSON.stringify(params),before);
  assert.equal(closed.vertices.length,64); assert.equal(closed.faces.length,34); assert.equal(open.faces.length,33);
  assert.deepEqual(open.vertices,closed.vertices); assert.deepEqual(open.faces,[closed.faces[0],...closed.faces.slice(2)]);
  near(closed.volume, Math.PI*h*(r*r+4*((R+r)/2)**2+R*R)/6);
  near(closed.circular.largeVolume-closed.circular.smallVolume,closed.volume);
  near(open.volume,closed.volume); near(closed.area-open.area,Math.PI*R*R);
  near(open.circular.areaCM2,open.area*100); near(closed.circular.capacityML,closed.volume*1000);
  for (const s of [closed,open]) {
    const measured = measures(s);
    assert.ok(measured.area/s.area>.99 && measured.area<=s.area+1e-9);
    if (!s.circular.openTop) { const polygonFactor = 32*Math.sin(2*Math.PI/32)/(2*Math.PI); near(measured.volume/s.volume,polygonFactor); }
    const band = s.net.parts[0], box = M.bounds(band);
    near(band.r-band.innerR,Math.hypot(h,R-r)); near(band.r*band.angle,2*Math.PI*R); near(band.innerR*band.angle,2*Math.PI*r);
    const netArea = (band.r**2-band.innerR**2)*band.angle/2+s.net.parts.slice(1).reduce((sum,p)=>sum+Math.PI*p.r*p.r,0);
    near(netArea,s.area);
    // Dense independent samples check analytic bounds; selected extrema must also be attained, including thin bands that exclude the center.
    const samples=[];
    for(const radius of [band.innerR,band.r])for(let i=0;i<=2000;i++)samples.push([radius*Math.cos(band.start+band.angle*i/2000),radius*Math.sin(band.start+band.angle*i/2000)]);
    for(const [x,y] of samples)assert.ok(x>=box.minX-1e-9&&x<=box.maxX+1e-9&&y>=box.minY-1e-9&&y<=box.maxY+1e-9);
    for(const [axis,min,max] of [[0,'minX','maxX'],[1,'minY','maxY']]) {near(Math.min(...samples.map(p=>p[axis])),box[min],1e-4);near(Math.max(...samples.map(p=>p[axis])),box[max],1e-4);}
    for(const circle of s.net.parts.slice(1))assert.ok(circle.center[0]-circle.r>box.maxX);
    if(s.net.parts.length===3){const [a,b]=s.net.parts.slice(1);assert.ok(Math.hypot(...sub(a.center,b.center))>a.r+b.r);}
    near(s.views.front.bounds.maxX-s.views.front.bounds.minX,2*R); near(s.views.front.bounds.maxY-s.views.front.bounds.minY,h);
    near(s.views.top.r,R); assert.equal(!!s.views.top.referenceCircle,s.circular.openTop);
  }
  // Every parameter combination independently projected with the new top-facing default and camera window.
  for(const rx of [-Math.PI/2,-.8,0,.8,Math.PI/2])for(const ry of [-Math.PI,-.55,0,.55,Math.PI,Math.PI-.55])for(const [x,y,z] of closed.vertices){
    const X=x*Math.cos(ry)+z*Math.sin(ry),Z=-x*Math.sin(ry)+z*Math.cos(ry),Y=y*Math.cos(rx)-Z*Math.sin(rx),ZZ=y*Math.sin(rx)+Z*Math.cos(rx);
    const px=360+600*X/(ZZ+6),py=300-600*Y/(ZZ+6);assert.ok(px>=40&&px<=680&&py>=40&&py<=560);points++;
  }
}
const s = M.compute('circularFrustum'); near(s.circular.capacityML,875*Math.PI); near(s.circular.slant*10,5*Math.sqrt(10));
const answers = {capacity:(875*Math.PI).toFixed(3),area:((125+75*Math.sqrt(10))*Math.PI).toFixed(3),dimensions:'inner',method:'difference',areaBasis:'lateral-both',volumeUnit:'mL',areaUnit:'cm2',assumption:'thin-wall'};
assert.equal(M.checkCircular({},false,answers).passed,true);
const openAnswers={...answers,area:((25+75*Math.sqrt(10))*Math.PI).toFixed(3),areaBasis:'lateral-small'};
assert.equal(M.checkCircular({},true,openAnswers).passed,true);
for(const [key,value]of Object.entries({dimensions:'outer',method:'average',areaBasis:'lateral',volumeUnit:'cm2',areaUnit:'cm3',assumption:'exact',capacity:'2.749',area:'8236.339'}))assert.equal(M.checkCircular({},true,{...openAnswers,[key]:value}).parts[key],false);
for(const bad of ['', ' ', 'NaN', 'Infinity', '0', '-1', '1e3', '2abc'])assert.equal(M.checkCircular({},true,{...openAnswers,capacity:bad}).valid,false);
for(const key of Object.keys(M.circularFields))assert.equal(M.checkCircular({},false,{...answers,[key]:''}).valid,false);
for(const q of [0,1,Infinity,NaN])assert.throws(()=>M.compute('circularFrustum',{q}),RangeError);
assert.throws(()=>M.compute('circularFrustum',{}, {openTop:'true'}),RangeError);
console.log(`Circular frustum: ${cases} open/closed snapshots, independent section integration and polygon-volume error, annular bounds/areas/arc lengths, visible caps, units/feedback and ${points} projected vertices passed.`);
