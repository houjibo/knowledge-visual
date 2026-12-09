'use strict';
const assert=require('node:assert/strict'),M=require('../math/high/assets/plane-parallel-criterion-model');
// These named-point/plane expectations are specified independently of the product builder.
const expected={
  standard:['11111','parallel','top','base',['A1','B1'],['A1','D1'],'A1'],
  middle:['11111','parallel','top','base',['I1','J1'],['I1','K1'],'I1'],
  tilted:['11111','parallel','tilted','tilted',['A1','D1'],['A1','E1'],'A1'],
  'parallel-true':['11011','parallel','top','base',['A1','B1'],['D1','C1'],null],
  'parallel-false':['11011','intersect','side','base',['A1','B1'],['U','V'],null],
  'outside-a':['01111','intersect','side','base',['A1','D1'],['A1','B1'],'A1'],
  'outside-b':['10111','intersect','side','base',['A1','B1'],['A1','D1'],'A1'],
  'outside-both':['00111','parallel','top','base',['A2','B2'],['A2','D2'],'A2'],
  'one-parallel':['11110','intersect','side','base',['A1','B1'],['A','A1'],'A1'],
  'coincident-lines':['11011','parallel','top','base',['A1','B1'],['B1','A1'],null],
  'bad-a':['01001','parallel','top','base',['A1','A1'],['A1','D1'],null],
  'bad-b':['10010','parallel','top','base',['A1','B1'],['A1','A1'],null],
  'bad-alpha':['00111','undefined','bad','base',['A1','B1'],['A1','D1'],'A1'],
  'bad-beta':['11100','undefined','top','bad',['A1','B1'],['A1','D1'],'A1'],
  'coincident-planes':['11100','coincident','base','base',['A','B'],['A','D'],'A']
};
const rule={contained:'both',pair:'intersect',parallel:'both',conclusion:'parallel'};
const fields=['aContained','bContained','intersection','aParallel','bParallel'];
const answer=([bits,relation])=>({...Object.fromEntries(fields.map((k,i)=>[k,bits[i]==='1'?'yes':'no'])),canApply:bits==='11111'?'yes':'no',relation});
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(rest=>[v,...rest])):[[]];
const needs={different:[],assume:[],intersection:['different','assume'],aParallel:['intersection'],bParallel:['intersection'],abParallel:['aParallel','bParallel'],contradiction:['abParallel'],finish:['contradiction']};
const reasons={different:'different',assume:'assumption',intersection:'planeFact',aParallel:'propertyA',bParallel:'propertyB',abParallel:'transitive',contradiction:'contradiction',finish:'definition'};
assert.deepEqual(M.cases.map(([k])=>k),Object.keys(expected));
let cases=0,valid=0,referencePoints=0;const counts={};
for(const l of [2,3,4])for(const w of [2,3,4])for(const h of [2,3,4])for(const orientation of ['xy','yz','zx'])for(const [caseKey,e]of Object.entries(expected)){
  const input={caseKey,l,w,h,orientation},beforeInput=JSON.stringify(input),s=M.build(input),[bits,relation,alpha,beta,ae,be,R]=e,a=answer(e);
  assert.equal(JSON.stringify(input),beforeInput);assert.equal(Object.isFrozen(input),false);
  assert.equal(Object.values(s.conditions).map(v=>v?'1':'0').join(''),bits);assert.equal(s.relation,relation);assert.equal(s.canApply,bits==='11111');
  assert.equal(M.judge(s,a).passed,true);for(const k of [...fields,'canApply'])assert.equal(M.judge(s,{...a,[k]:a[k]==='yes'?'no':'yes'}).passed,false);
  for(const other of Object.keys(M.relations).filter(k=>k!==relation))assert.equal(M.judge(s,{...a,relation:other}).passed,false);
  assert.equal(M.judge(s,{...a,relation:''}).valid,false);
  const undo=p=>orientation==='xy'?p:orientation==='yz'?[p[1],p[2],p[0]]:[p[2],p[0],p[1]];
  const expectedPoints={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h],I1:[l/2,w/2,h],J1:[l,w/2,h],K1:[l/2,w,h],E:[l/2,0,l],F:[l/2,w,l],E1:[l/2,0,l+h],F1:[l/2,w,l+h],U:[0,0,h/2],V:[l,0,h/2],A2:[0,0,2*h],B2:[l,0,2*h],D2:[0,w,2*h],M:[l/2,0,0],M1:[l/2,0,h]};
  for(const [name,p]of Object.entries(s.points))assert.deepEqual(undo(p),expectedPoints[name]);
  const planeValue=(p,type,isAlpha)=>{const [x,y,z]=undo(p);return type==='base'?z:type==='top'?z-h:type==='side'?y:z-2*x-(isAlpha?h:0);};
  for(const [name,type,isAlpha]of [['alpha',alpha,true],['beta',beta,false]]){
    const f=s[name];assert.equal(!!f,type!=='bad');if(!f)continue;
    for(const p of f.patch)close(planeValue(p,type,isAlpha),0);
    const p=f.definedBy.map(n=>s.points[n]),normal=cross(sub(p[1],p[0]),sub(p[2],p[0]));assert.ok(norm(normal)>0);
    for(const q of f.patch)close(dot(sub(q,p[0]),normal),0);
  }
  assert.deepEqual(s.selection.a,ae);assert.deepEqual(s.selection.b,be);
  for(const [name,ends]of [['a',ae],['b',be]]){const line=s[name];assert.equal(!!line,ends[0]!==ends[1]);if(line){assert.deepEqual(line.p,s.points[ends[0]]);assert.deepEqual(line.q,s.points[ends[1]]);}}
  assert.equal(!!s.R,R!==null);if(R){assert.deepEqual(undo(s.R),expectedPoints[R]);for(const line of [s.a,s.b])close(norm(cross(sub(s.R,line.p),sub(line.q,line.p))),0);referencePoints++;}
  for(const [name,type,isAlpha]of [['alpha',alpha,true],['beta',beta,false]])assert.equal(s.referencePosition[name],!R?'noUniquePoint':type==='bad'?'undefined':planeValue(s.R,type,isAlpha)===0?'on':'outside');
  assert.equal(!!s.actualLine,relation==='intersect');
  if(s.actualLine){
    const c=s.actualLine;for(const t of [-3,0,.5,4]){const p=c.p.map((v,i)=>v+t*(c.q[i]-v));close(planeValue(p,alpha,true),0);close(planeValue(p,beta,false),0);}
    const d=sub(c.q,c.p);close(norm(cross(d,sub(s.points.B,s.points.A))),0);assert.ok(norm(d)>0);
    if(s.R)assert.ok(norm(cross(sub(s.R,c.p),d))>0,'reference intersection must not be relabelled as a common point of the planes');
  }
  if(caseKey==='outside-both'){assert.notEqual(planeValue(s.R,alpha,true),0);assert.equal(s.relation,'parallel');}
  const sceneBefore=JSON.stringify(s);
  if(s.canApply){
    assert.equal(s.actualLine,null);assert.equal(Object.hasOwn(s.points,'c'),false);valid++;
    for(const first of [['different','assume'],['assume','different']])for(const middle of [['aParallel','bParallel'],['bParallel','aParallel']]){
      let state=M.start(s,a,rule);for(const k of [...first,'intersection',...middle,'abParallel','contradiction','finish']){const r=M.submit(s,a,rule,state,k,reasons[k]);assert.equal(r.passed,true);state=r.state;}assert.equal(state.complete,true);
    }
  }else{assert.equal(M.start(s,a,rule),null);assert.equal(M.submit(s,a,rule,null,'different','different').type,'premises');}
  assert.equal(JSON.stringify(s),sceneBefore);counts[relation]=(counts[relation]||0)+1;cases++;
}
assert.equal(cases,1215);assert.equal(valid,243);assert.equal(referencePoints,810);assert.deepEqual(counts,{parallel:648,intersect:324,undefined:162,coincident:81});
const s=M.build(),a=answer(expected.standard),keys=Object.keys(needs);let legal=0;
for(const order of permutations(keys)){
  let state=M.start(s,a,rule),seen=new Set(),complete=true;
  for(const k of order){const can=needs[k].every(v=>seen.has(v)),before=JSON.stringify(state),r=M.submit(s,a,rule,state,k,reasons[k]);assert.equal(r.passed,can,order.join(','));if(can)seen.add(k);else{complete=false;assert.equal(JSON.stringify(state),before);}state=r.state;}
  assert.equal(state.complete,complete);if(complete)legal++;
}
assert.equal(legal,4);
let state=M.start(s,a,rule);
for(const k of keys){for(const reason of Object.keys(M.reasons).filter(v=>v!==reasons[k])){const before=JSON.stringify(state),r=M.submit(s,a,rule,state,k,reason);assert.equal(r.type,'reason');assert.equal(JSON.stringify(state),before);}state=M.submit(s,a,rule,state,k,reasons[k]).state;}
assert.equal(state.complete,true);assert.equal(M.submit(s,a,rule,state,'finish','definition').type,'duplicate');
const undone=M.undo(s,a,rule,state,'different');assert.deepEqual(undone.accepted.map(r=>r.key),['assume']);assert.equal(state.accepted.length,8);
const fork=M.undo(s,a,rule,state,'aParallel');assert.deepEqual(fork.accepted.map(r=>r.key),['different','assume','intersection','bParallel']);
for(const raw of [{l:3},{w:2},{h:4},{orientation:'yz'},{caseKey:'middle'}]){const next=M.build(raw);assert.equal(M.submit(next,a,rule,state,'finish','definition').type,'stale');assert.equal(M.undo(next,a,rule,state,'finish').accepted.length,0);}
for(const forged of [{...state,complete:false},{...state,accepted:[{key:'finish',reason:'definition'}],complete:false},{...state,accepted:[{key:'assume',reason:'picture'}],complete:false},{...state,accepted:[{key:'assume',reason:'assumption'},{key:'assume',reason:'assumption'}],complete:false}])assert.equal(M.submit(s,a,rule,forged,'finish','definition').type,'stale');
const caller={signature:state.signature,accepted:state.accepted.map(r=>({...r})),complete:true},before=JSON.stringify(caller);M.submit(s,a,rule,caller,'finish','target');M.undo(s,a,rule,caller,'different');assert.equal(JSON.stringify(caller),before);assert.equal(Object.isFrozen(caller),false);assert.equal(Object.isFrozen(caller.accepted[0]),false);
for(const k of Object.keys(rule))for(const[v]of M.ruleChoices[k]){const r={...rule,[k]:v};assert.equal(M.judgeRule(r).passed,v===rule[k]);if(v!==rule[k])assert.equal(M.start(s,a,r),null);}
assert.equal(M.start(s,{...a,aContained:'no'},rule),null);assert.equal(M.start(s,a,{}),null);
for(const raw of [null,[],{l:0},{w:2.5},{h:NaN},{caseKey:'toString'},{orientation:'x'}])assert.throws(()=>M.build(raw),RangeError);
console.log(`Plane parallel criterion: ${cases} independent geometric cases, ${valid} valid, ${referencePoints} actual reference intersections; 40320 proof orders/${legal} legal, exact real c versus R, undefined objects, wrong reasons and immutable/stale/forged state/transitive undo passed.`);
