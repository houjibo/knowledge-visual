'use strict';
const assert=require('node:assert/strict'),M=require('../math/high/assets/parallel-criterion-model');
const expected={standard:['111','parallel','intersect'],middle:['111','parallel','intersect'],tilted:['111','parallel','intersect'],contained:['011','contained','coincident'],'outside-b-true':['101','parallel','parallel'],'outside-b-false':['101','intersect','intersect'],'direction-false':['110','intersect','notConstructed'],'direction-true':['110','parallel','notConstructed'],coincident:['010','contained','notConstructed'],'bad-a':['010','undefined','notConstructed'],'bad-b':['100','parallel','notConstructed'],'bad-plane':['001','undefined','undefined']};
const rule={outside:'notContained',contained:'in',pair:'parallel',conclusion:'parallel'};
const answer=([bits,relation])=>({...Object.fromEntries(['outside','contained','parallel'].map((k,i)=>[k,bits[i]==='1'?'yes':'no'])),canApply:bits==='111'?'yes':'no',relation});
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a),close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(rest=>[v,...rest])):[[]];
// The dependency oracle is independent of the product's steps/reasons.
const needs={coplanar:[],different:['coplanar'],intersection:['coplanar','different'],assume:[],commonpoint:['intersection','assume'],contradiction:['commonpoint'],finish:['contradiction']};
const reasons={coplanar:'twoParallel',different:'outside',intersection:'sharedLine',assume:'assumption',commonpoint:'membership',contradiction:'parallelDefinition',finish:'linePlaneDefinition'};
let count=0,valid=0;const actual={},planes={};
for(const l of [2,3,4])for(const w of [2,3,4])for(const h of [2,3,4])for(const orientation of ['xy','yz','zx'])for(const [caseKey,e]of Object.entries(expected)){
  const input={caseKey,l,w,h,orientation},inputBefore=JSON.stringify(input),s=M.build(input),[bits,relation,beta]=e,a=answer(e);
  assert.equal(JSON.stringify(input),inputBefore);assert.equal(Object.isFrozen(input),false);
  assert.equal(Object.values(s.conditions).map(v=>v?'1':'0').join(''),bits);assert.equal(s.relation,relation);assert.equal(s.planes,beta);assert.equal(s.canApply,bits==='111');
  assert.equal(M.judge(s,a).passed,true);for(const k of ['outside','contained','parallel','canApply'])assert.equal(M.judge(s,{...a,[k]:a[k]==='yes'?'no':'yes'}).passed,false);
  for(const wrong of Object.keys(M.relations).filter(k=>k!==relation))assert.equal(M.judge(s,{...a,relation:wrong}).passed,false);
  assert.equal(M.judge(s,{...a,relation:''}).valid,false);
  // Verify raw coordinates against independent box/tilted plane equations, undoing each cyclic rotation.
  const undo=p=>orientation==='xy'?p:orientation==='yz'?[p[1],p[2],p[0]]:[p[2],p[0],p[1]];
  assert.deepEqual(undo(s.points.B),[l,0,0]);assert.deepEqual(undo(s.points.D1),[0,w,h]);
  const planeValue=p=>{const q=undo(p);return caseKey==='tilted'?q[2]-2*q[0]:q[2];};
  if(s.alpha){for(const p of s.alpha.patch)close(planeValue(p),0);assert.ok(norm(s.alpha.math.n)>0);}else assert.equal(caseKey,'bad-plane');
  if(s.a){assert.deepEqual(s.a.p,s.points[s.selection.a[0]]);assert.deepEqual(s.a.q,s.points[s.selection.a[1]]);assert.ok(norm(sub(s.a.q,s.a.p))>0);}else assert.equal(caseKey,'bad-a');
  if(s.b){assert.deepEqual(s.b.p,s.points[s.selection.b[0]]);assert.deepEqual(s.b.q,s.points[s.selection.b[1]]);}else assert.equal(caseKey,'bad-b');
  if(s.X){assert.ok(['outside-b-false','direction-false'].includes(caseKey));assert.deepEqual(s.X,s.points.A);close(planeValue(s.X),0);}else assert.notEqual(relation,'intersect');
  if(s.beta){
    assert.ok(s.a&&s.b);const n=cross(sub(s.a.q,s.a.p),sub(s.b.p,s.a.p));assert.ok(norm(n)>0);
    for(const p of [...s.beta.patch,s.a.p,s.a.q,s.b.p,s.b.q])close(dot(sub(p,s.a.p),n),0);
    if(beta==='coincident')for(const p of s.beta.patch)close(planeValue(p),0);
    if(beta==='parallel'){const v=planeValue(s.beta.patch[0]);assert.notEqual(v,0);for(const p of s.beta.patch)close(planeValue(p),v);}
    if(s.intersection){
      const c=s.intersection;for(const t of [-3,0,.5,4]){const p=c.p.map((v,i)=>v+t*(c.q[i]-v));close(planeValue(p),0);close(dot(sub(p,s.a.p),n),0);}
      assert.equal(s.intersectionIsB,['standard','middle','tilted'].includes(caseKey));
      if(caseKey==='outside-b-false'){close(norm(cross(sub(c.q,c.p),sub(s.points.B,s.points.A))),0);close(norm(cross(sub(s.points.A,c.p),sub(c.q,c.p))),0);}
    }else assert.notEqual(beta,'intersect');
  }else assert.equal(beta,'notConstructed');
  if(bits==='111'){
    assert.equal(s.X,null);assert.equal(Object.hasOwn(s.points,'P'),false);valid++;
    let state=M.start(s,a,rule);for(const k of ['assume','coplanar','different','intersection','commonpoint','contradiction','finish']){const r=M.submit(s,a,rule,state,k,reasons[k]);assert.equal(r.passed,true);state=r.state;}assert.equal(state.complete,true);
  }else{assert.equal(M.start(s,a,rule),null);assert.equal(M.submit(s,a,rule,null,'coplanar','twoParallel').type,'premises');}
  actual[relation]=(actual[relation]||0)+1;planes[beta]=(planes[beta]||0)+1;count++;
}
assert.equal(count,972);assert.equal(valid,243);assert.deepEqual(actual,{parallel:486,contained:162,intersect:162,undefined:162});assert.deepEqual(planes,{intersect:324,coincident:81,parallel:81,notConstructed:405,undefined:81});
const s=M.build(),a=answer(expected.standard),keys=Object.keys(needs);let legal=0;
for(const order of permutations(keys)){
  let seen=new Set(),expectedComplete=true,state=M.start(s,a,rule);
  for(const k of order){const can=needs[k].every(v=>seen.has(v)),before=JSON.stringify(state),r=M.submit(s,a,rule,state,k,reasons[k]);assert.equal(r.passed,can,order.join(','));if(can)seen.add(k);else{expectedComplete=false;assert.equal(JSON.stringify(state),before);}state=r.state;}
  assert.equal(state.complete,expectedComplete);if(expectedComplete)legal++;
}
assert.equal(legal,4);
let state=M.start(s,a,rule);
for(const k of keys){
  for(const reason of Object.keys(M.reasons).filter(v=>v!==reasons[k])){const before=JSON.stringify(state),r=M.submit(s,a,rule,state,k,reason);assert.equal(r.type,'reason');assert.equal(JSON.stringify(state),before);}
  state=M.submit(s,a,rule,state,k,reasons[k]).state;
}
assert.equal(state.complete,true);
const undo=M.undo(s,a,rule,state,'coplanar');assert.deepEqual(undo.accepted.map(r=>r.key),['assume']);assert.equal(state.accepted.length,7);
const undoAssume=M.undo(s,a,rule,state,'assume');assert.deepEqual(undoAssume.accepted.map(r=>r.key),['coplanar','different','intersection']);
for(const c of [{l:3},{w:2},{h:4},{orientation:'yz'},{caseKey:'middle'}]){const next=M.build(c);assert.equal(M.submit(next,a,rule,state,'finish','linePlaneDefinition').type,'stale');assert.equal(M.undo(next,a,rule,state,'finish').accepted.length,0);}
for(const forged of [{...state,complete:false},{...state,accepted:[{key:'finish',reason:'linePlaneDefinition'}],complete:false},{...state,accepted:[{key:'assume',reason:'picture'}],complete:false},{...state,accepted:[{key:'assume',reason:'assumption'},{key:'assume',reason:'assumption'}],complete:false}])assert.equal(M.submit(s,a,rule,forged,'finish','linePlaneDefinition').type,'stale');
const caller={signature:state.signature,accepted:state.accepted.map(r=>({...r})),complete:true},before=JSON.stringify(caller);M.submit(s,a,rule,caller,'finish','target');M.undo(s,a,rule,caller,'coplanar');assert.equal(JSON.stringify(caller),before);assert.equal(Object.isFrozen(caller),false);assert.equal(Object.isFrozen(caller.accepted[0]),false);
for(const k of Object.keys(rule))for(const [v]of M.ruleChoices[k]){const r={...rule,[k]:v};assert.equal(M.judgeRule(r).passed,v===rule[k]);if(v!==rule[k])assert.equal(M.start(s,a,r),null);}
assert.equal(M.start(s,{...a,outside:'no'},rule),null);assert.equal(M.start(s,a,{}),null);
for(const raw of [null,[],{l:0},{w:2.5},{h:NaN},{caseKey:'toString'},{orientation:'x'}])assert.throws(()=>M.build(raw),RangeError);
console.log(`Parallel criterion: ${count} independent geometric cases, ${valid} valid, 5040 proof orders/${legal} legal; beta/intersection, invalid objects, all wrong reasons, immutable/stale/forged state and transitive undo passed.`);
