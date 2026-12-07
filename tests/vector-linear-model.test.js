const assert=require('node:assert/strict'),M=require('../math/high/assets/vector-linear-model');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);let count=0;
for(let angleA=0;angleA<=360;angleA++)for(let tick=-30;tick<=30;tick++)for(const mode of ['add','sub','para','scale']){
 const angleB=(angleA+73)%361,s=M.snapshot({angleA,angleB,tick,mode}),a=[Math.sqrt(13)*Math.cos(angleA*Math.PI/180),Math.sqrt(13)*Math.sin(angleA*Math.PI/180)],b=[Math.sqrt(10)*Math.cos(angleB*Math.PI/180),Math.sqrt(10)*Math.sin(angleB*Math.PI/180)];
 s.a.forEach((x,i)=>near(x,a[i]));s.b.forEach((x,i)=>near(x,b[i]));near(Math.hypot(...s.a),Math.sqrt(13));near(Math.hypot(...s.b),Math.sqrt(10));s.scaled.forEach((x,i)=>near(x,a[i]*tick/10));near(s.normScaled,Math.abs(tick)/10*Math.sqrt(13));assert.equal(s.direction,tick===0?'zero':tick<0?'opposite':'same');
 const expected=a.map((x,i)=>mode==='scale'?x*tick/10:mode==='sub'?x-b[i]:x+b[i]);s.result.forEach((x,i)=>near(x,expected[i]));
 const segs=s.segments.filter(x=>x.kind==='path');if(mode==='add'||mode==='sub'){assert.deepEqual(segs[0].a,[0,0]);segs[0].b.forEach((x,i)=>near(x,a[i]));segs[1].a.forEach((x,i)=>near(x,a[i]));segs[1].b.forEach((x,i)=>near(x,expected[i]));}if(mode==='scale'){assert.deepEqual(segs[0].a,[0,0]);segs[0].b.forEach((x,i)=>near(x,expected[i]));}
 for(const q of s.segments)for(const p of [q.a,q.b]){const x=210+(p[0]-s.fit.cx)*s.fit.unit,y=200-(p[1]-s.fit.cy)*s.fit.unit;assert.ok(x>=50-1e-8&&x<=370+1e-8&&y>=50-1e-8&&y<=350+1e-8);}
 count++;
}
for(const mode of ['add','sub','para','scale'])for(const p of [0,.25,.5,.75,1]){
 const s=M.snapshot({angleA:180,angleB:270,tick:-20,mode,progress:p});assert.equal(s.segments.some(x=>x.kind==='result'),p===1);if(mode==='scale')s.segments.find(x=>x.kind==='path').v.forEach((x,i)=>near(x,s.scaled[i]*p));
 if(mode==='add'||mode==='sub'){const paths=s.segments.filter(x=>x.kind==='path');paths[0].v.forEach((x,i)=>near(x,s.a[i]*Math.min(1,p*2)));assert.equal(paths.length,p>.5?2:1);}
}
const base={angleA:34,angleB:72,tick:10,mode:'add'};for(const k of ['angleA','angleB','tick'])for(const v of ['',null,[],{},'NaN','1e2','3.5',Infinity])assert.equal(M.snapshot({...base,[k]:v}),null);
for(const mode of ['__proto__','other',''])assert.equal(M.snapshot({...base,mode}),null);for(const progress of [-1,2,'',null,NaN])assert.equal(M.snapshot({...base,progress}),null);
for(const degrees of [0,90,180,270,360]){const s=M.snapshot({...base,angleA:degrees,tick:0,mode:'scale'});assert.deepEqual(s.scaled,[0,0]);}
console.log('Linear product:',count,'angle/tick/mode states independently checked; fixed norms, signed scaling, all actual endpoints/bounds, staged construction and invalid input passed.');
