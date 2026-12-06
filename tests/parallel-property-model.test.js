'use strict';
const assert=require('node:assert/strict'),M=require('../math/high/assets/parallel-property-model');
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const expected={valid:[[true,true,true],'parallel'],'inclined-valid':[[true,true,true],'parallel'],'same-line':[[false,true,true],'coincident'],cross:[[false,true,true],'intersect'],'outside-parallel':[[true,false,true],'parallel'],'outside-skew':[[true,false,true],'skew'],'outside-cross':[[false,false,true],'intersect'],'parallel-planes':[[true,true,false],'undefined'],'coincident-planes':[[false,true,false],'undefined'],'inclined-outside':[[true,false,true],'parallel']};
const reason={separate:'planeDefinition',coplanar:'containment',disjoint:'contradiction',parallel:'lineDefinition'},keys=Object.keys(reason),permutations=arr=>arr.length?arr.flatMap((v,i)=>permutations(arr.filter((_,j)=>i!==j)).map(rest=>[v,...rest])):[[]];
let scenes=0,orders=0,completeOrders=0;
for(const l of [2,3,4])for(const w of [2,3,4])for(const h of [2,3,4])for(const orientation of ['xy','yz','zx'])for(const [caseKey,[conditions,relation]]of Object.entries(expected)){
 const scene=M.build({caseKey,l,w,h,orientation}),snapshot=JSON.stringify(scene);assert.deepEqual(Object.values(scene.conditions),conditions);assert.equal(scene.relation,relation);assert.equal(scene.canApply,conditions.every(Boolean));
 const answer={...Object.fromEntries(['parallel','contained','intersection'].map((k,i)=>[k,conditions[i]?'yes':'no'])),canApply:scene.canApply?'yes':'no',relation};assert.equal(M.judge(scene,answer).passed,true);for(const k of ['parallel','contained','intersection','canApply'])assert.equal(M.judge(scene,{...answer,[k]:answer[k]==='yes'?'no':'yes'}).passed,false);assert.equal(M.judge(scene,{...answer,relation:''}).valid,false);assert.equal(JSON.stringify(scene),snapshot);
 // Use raw points and independent plane equations to verify generated patches/lines.
 const normal=f=>{const ps=f.definedBy.map(k=>scene.points[k]);return cross(sub(ps[1],ps[0]),sub(ps[2],ps[0]));};
 for(const f of [scene.alpha,scene.beta]){const n=normal(f),p=scene.points[f.definedBy[0]];assert.ok(norm(n)>0);for(const q of f.patch)close(dot(sub(q,p),n),0);}
 if(scene.b){
  for(const t of [-2,0,.5,3]){const p=scene.b.p.map((v,i)=>v+t*(scene.b.q[i]-v));for(const f of [scene.alpha,scene.beta])close(dot(sub(p,scene.points[f.definedBy[0]]),normal(f)),0);}
  const da=sub(scene.a.q,scene.a.p),db=sub(scene.b.q,scene.b.p),offset=sub(scene.b.p,scene.a.p);
  if(relation==='parallel'){close(norm(cross(da,db)),0);assert.ok(norm(cross(offset,da))>0);}if(relation==='coincident'){close(norm(cross(da,db)),0);close(norm(cross(offset,da)),0);}if(relation==='skew'){assert.ok(norm(cross(da,db))>0);assert.ok(Math.abs(dot(offset,cross(da,db)))>0);}if(relation==='intersect'){assert.ok(norm(cross(da,db))>0);close(dot(offset,cross(da,db)),0);const witness=scene.points[caseKey==='cross'?'B':'A'];close(norm(cross(sub(witness,scene.a.p),da)),0);close(norm(cross(sub(witness,scene.b.p),db)),0);}
 }else{assert.equal(relation,'undefined');close(norm(cross(normal(scene.alpha),normal(scene.beta))),0);}
 if(scene.canApply){
  for(const order of permutations(keys)){
   let state=M.startProof(scene);for(const key of order){const before=JSON.stringify(state),r=M.submitProof(scene,state,key,reason[key]);if(!r.passed)assert.equal(JSON.stringify(state),before);state=r.state;}
   const index=k=>order.indexOf(k),legal=index('separate')<index('disjoint')&&index('coplanar')<index('parallel')&&index('disjoint')<index('parallel');assert.equal(state.complete,legal,order.join(','));orders++;if(legal)completeOrders++;
  }
 }else{const state=M.startProof(scene),r=M.submitProof(scene,state,'separate','planeDefinition');assert.equal(r.type,'premises');assert.equal(r.state,state);assert.deepEqual(r.missing,['parallel','contained','intersection'].filter((_,i)=>!conditions[i]));}
 scenes++;
}
assert.equal(scenes,810);assert.equal(orders,3888);assert.equal(completeOrders,486);
const scene=M.build();let state=M.startProof(scene);
for(const key of keys){for(const wrong of Object.keys(M.reasons).filter(k=>k!==reason[key])){const before=JSON.stringify(state),r=M.submitProof(scene,state,key,wrong);assert.equal(r.type,'reason');assert.equal(r.passed,false);assert.equal(r.state,state);assert.equal(JSON.stringify(state),before);}state=M.submitProof(scene,state,key,reason[key]).state;const again=M.submitProof(scene,state,key,reason[key]);assert.equal(again.passed,false);assert.equal(again.state,state);}
assert.equal(state.complete,true);const backed=M.undoProof(scene,state);assert.equal(backed.complete,false);assert.equal(backed.accepted.length,3);assert.equal(state.accepted.length,4);assert.equal(M.submitProof(scene,backed,'parallel','lineDefinition').state.complete,true);
for(const raw of [{l:3},{w:2},{h:4},{orientation:'yz'},{caseKey:'outside-parallel'}]){const next=M.build(raw);const stale=M.submitProof(next,state,'parallel','lineDefinition');assert.equal(stale.type,'stale');assert.equal(stale.state.complete,false);assert.equal(stale.state.accepted.length,0);assert.equal(state.accepted.length,4);assert.equal(M.undoProof(next,state).accepted.length,0);}
for(const raw of [{l:0},{w:2.5},{h:NaN},{caseKey:'x'},{orientation:'x'}])assert.throws(()=>M.build(raw),RangeError);
assert.equal(M.submitProof(scene,M.startProof(scene),'disjoint','contradiction').type,'dependency');assert.equal(M.submitProof(scene,M.startProof(scene),'','').type,'input');
console.log(`Parallel property: ${scenes} independent geometric scenes, ${orders} proof orders (${completeOrders} complete), wrong/circular/picture reasons, stale prerequisites and immutable undo passed.`);
