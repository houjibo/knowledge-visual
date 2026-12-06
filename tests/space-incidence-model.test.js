'use strict';
const assert=require('node:assert/strict'),M=require('../math/high/assets/space-incidence-model');
const sub=(p,q)=>p.map((x,i)=>x-q[i]),dot=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0),cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],norm=p=>Math.hypot(...p),close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const expected={definitions:[['on',true],['outside',true],['on',true],['outside',true],['intersect',true],['parallel',true],['skew',true],['skew',true],['coincident',true],['contained',true],['intersect',true],['intersect',true],['parallel',true],['intersect',true],['parallel',true],['coincident',true],['undefined',false],['undefined',false]],three:[['unique',true],['multiple',false],['multiple',false]],two:[['contained',true],['intersect',false],['contained',false],['parallel',false]],planes:[['single',true],['none',false],['infinite',false],['single',false]],transitive:[['parallel',true],['intersect',false],['coincident',false],['skew',false],['parallel',false]]};
let scenarios=0,angleCases=0;
for(const a of [2,3,4])for(const b of [2,3,4])for(const c of [2,3,4])for(const [task,rows]of Object.entries(expected))for(const [i,[key]]of M.catalog[task].cases.entries()){
 const s=M.build({task,case:key,a,b,c}),before=JSON.stringify(s),[answer,premise]=rows[i];assert.deepEqual(s.answers,[answer]);assert.equal(s.premise,premise);
 const good={premise:premise?'yes':'no',conclusions:[answer]};assert.equal(M.judge(s,good).passed,true);assert.equal(M.judge(s,{...good,premise:premise?'no':'yes'}).passed,false);assert.equal(M.judge(s,{premise:good.premise,conclusions:[]}).valid,false);assert.equal(M.judge(s,{...good,conclusions:[answer,answer]}).valid,false);assert.equal(M.judge(s,{...good,conclusions:['unknown']}).valid,false);assert.equal(JSON.stringify(s),before);
 // Independent parametric line/plane incidence: use raw endpoint/polygon coordinates.
 for(const l of s.lines)if(l.math){assert.ok(norm(sub(l.b,l.a))>0);for(const f of s.planes)if(f.math){const origin=f.polygon[0],u=sub(f.polygon[1],origin),v=sub(f.polygon.at(-1),origin),n=cross(u,v),den=dot(sub(l.b,l.a),n),num=dot(sub(origin,l.a),n),r=M.linePlane(l.math,f.math);if(den){assert.equal(r.relation,'intersect');close(dot(sub(r.intersection,origin),n),0);close(norm(cross(sub(r.intersection,l.a),sub(l.b,l.a))),0);close((r.intersection[0]-l.a[0])*den,(l.b[0]-l.a[0])*num);}else assert.equal(r.relation,num===0?'contained':'parallel');}}
 if(task==='two'&&key==='one-in'){assert.notDeepEqual(s.marks[0].p,s.marks[1].p);assert.equal(M.onPlane(s.marks[0].p,s.planes[0].math),true);assert.equal(M.onPlane(s.marks[1].p,s.planes[0].math),false);}
 if(task==='definitions'&&key==='bad-plane')assert.deepEqual(s.marks.map(m=>m.p),[[0,0,0],[a/2,0,0],[a,0,0]]);
 if(task==='three'&&key!=='noncollinear'){assert.equal(s.planes.length,2);assert.notDeepEqual(s.planes[0].math.n,s.planes[1].math.n);for(const mark of s.marks)for(const f of s.planes)assert.equal(M.onPlane(mark.p,f.math),true);}
 if(task==='definitions'&&key==='skew-crossing'){const k=s.points.K;close(k[0]+k[1]/2,a/2);close(k[2]+k[1]/2,0);assert.ok(k[1]!==0);}
 if(task==='definitions'&&key==='line-outside-cross'){const x=s.marks[0].p;assert.deepEqual(x,[2*a,b/2,0]);assert.ok(x[0]>a);}
 scenarios++;
}
for(const theta of [30,60,90,120,150])for(const flip of ['none','first','second','both'])for(const [key]of M.catalog.angles.cases){
 const s=M.build({task:'angles',case:key,theta,flip});const rays=s.angles.second.map(deg=>[Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180)]),chord=norm(sub(rays[0],rays[1])),beta=2*Math.asin(Math.min(1,chord/2))*180/Math.PI;close(s.angles.beta,beta);const actual=[];if(Math.abs(theta-beta)<1e-7)actual.push('equal');if(Math.abs(theta+beta-180)<1e-7)actual.push('supplement');if(!actual.length)actual.push('neither');assert.deepEqual(s.answers,actual);assert.equal(s.premise,key==='paired');assert.equal(M.judge(s,{premise:s.premise?'yes':'no',conclusions:actual}).passed,true);if(theta===90&&key==='paired'){assert.deepEqual(actual,['equal','supplement']);assert.equal(M.judge(s,{premise:'yes',conclusions:['equal']}).passed,false);}angleCases++;
}
// Endpoint reversal, translated anchors and line/plane naming cannot change relations.
for(const a of [2,3,4]){
 const l=M.line([0,0,0],[a,0,0]),same=M.line([3*a,0,0],[2*a,0,0]),skew=M.line([0,1,1],[0,2,1]),parallel=M.line([0,1,0],[a,1,0]);assert.equal(M.lineRelation(l,same),'coincident');assert.equal(M.lineRelation(l,skew),'skew');assert.equal(M.lineRelation(l,parallel),'parallel');
 const f=M.plane([0,0,0],[a,0,0],[0,2,0]),sameF=M.plane([2*a,3,0],[a,0,0],[0,2,0]),g=M.plane([0,0,0],[a,0,0],[0,0,2]),r=M.planeRelation(f,g);assert.equal(M.planeRelation(f,sameF).relation,'coincident');assert.equal(r.relation,'intersect');for(const t of [-3,0,2]){const p=r.intersection.a.map((x,i)=>x+t*r.intersection.d[i]);close(p[1],0);close(p[2],0);}
}
// Non-axis planes and intersection outside a display patch.
const f=M.plane([1,0,0],[0,1,0],[0,0,1]),g=M.plane([2,0,0],[0,2,0],[0,0,-1]),r=M.planeRelation(f,g);assert.equal(r.relation,'intersect');for(const t of [-.5,0,.5]){const p=r.intersection.a.map((x,i)=>x+t*r.intersection.d[i]);close(p.reduce((a,b)=>a+b,0),1);close(p[0]+p[1]-2*p[2],2);}
assert.equal(M.line([0,0,0],[0,0,0]),null);assert.equal(M.plane([0,0,0],[1,0,0],[2,0,0]),null);assert.equal(M.lineRelation(null,M.line([0,0,0],[1,0,0])),'undefined');assert.equal(M.planeRelation(null,f).relation,'undefined');
for(const p of [[NaN,0,0],[Infinity,0,0],[17,0,0],[.1,0,0],[1,2]])assert.throws(()=>M.point(p),RangeError);
for(const raw of [{a:0},{b:2.5},{c:Infinity},{task:'x'},{task:'two',case:'x'},{task:'angles',theta:0},{task:'angles',flip:'x'}])assert.throws(()=>M.build(raw),RangeError);
console.log(`Space incidence: ${scenarios} size/case scenes and ${angleCases} direction/angle cases; independent parametric intersections, projection counterexample, prerequisite/conclusion separation and degeneracy passed.`);
