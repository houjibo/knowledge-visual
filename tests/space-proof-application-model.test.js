'use strict';
const assert=require('node:assert/strict');
const M=require('../math/high/assets/space-proof-application-model.js');
const add=(p,q)=>p.map((x,i)=>x+q[i]);
const sub=(p,q)=>p.map((x,i)=>x-q[i]);
const dot=(p,q)=>p.reduce((s,x,i)=>s+x*q[i],0);
const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
const zero=p=>p.every(x=>x===0);
const square=p=>dot(p,p);
const copy=x=>JSON.parse(JSON.stringify(x));
const yesNo=b=>b?'yes':'no';
const range=[2,3,4];
const frames=['axial','tilted','spatial'];
const tetraVariants=['given','withheldA','withheldD','unequalA','unequalD','collapsed'];
const boxVariants=['given','withheldSquare','withheldNormal','rectangle','slanted','collapsed'];
const base={goal:'perpendicular',shape:'yes',first:'yes',second:'yes',eligible:'yes'};
const tetraPlan={...base,targetLine:'BC',targetPlane:'ADO',point:'midBC',line1:'AO',line2:'DO'};
const boxPlan=aux=>({...base,targetLine:'BD',targetPlane:'ACC1A1',point:aux==='OO1'?'diagonalIntersection':'notNeeded',line1:'AC',line2:aux});
// These proof statements/reasons/dependencies are independently specified contracts.
// No model fields/reference/definition is used to generate expected answers or orders.
const chains={
  tetra:{first:['isoA',[]],second:['isoD',[]],contained:['planePoints',[]],intersection:['nondegenerate',[]],finish:['g3',['first','second','contained','intersection']]},
  AA1:{diagonals:['square',[]],vertical:['boxGiven',[]],basePerp:['normalDefinition',['vertical']],contained:['diagonalPlane',[]],intersection:['nondegenerate',[]],finish:['g3',['diagonals','basePerp','contained','intersection']]},
  CC1:{diagonals:['square',[]],vertical:['boxGiven',[]],basePerp:['normalDefinition',['vertical']],contained:['diagonalPlane',[]],intersection:['nondegenerate',[]],finish:['g3',['diagonals','basePerp','contained','intersection']]},
  OO1:{diagonals:['square',[]],vertical:['boxGiven',[]],basePerp:['normalDefinition',['vertical']],auxPerp:['parallelRight',['basePerp']],contained:['planeParallelConstruction',[]],intersection:['nondegenerate',[]],finish:['g3',['diagonals','auxPerp','contained','intersection']]}
};
let geometric=0,confirmedAnalyses=0,executions=0,rejections=0;
function checkShape(s,defined,perpendicular){
  const q=s.qpoints;
  assert(Object.values(q).every(p=>p.length===3&&p.every(Number.isSafeInteger)));
  const [x,y]=s.lineNames,[a,b,c]=s.planeNames;
  const d=sub(q[y],q[x]),n=cross(sub(q[b],q[a]),sub(q[c],q[a]));
  assert.equal(!zero(n)&&!zero(d),defined);
  assert.equal(defined&&zero(cross(d,n)),perpendicular);
  assert.equal(s.actual.defined,defined);assert.equal(s.actual.perpendicular,perpendicular);
  assert.equal(s.actual.relation,!defined?'undefined':perpendicular?'perpendicular':'intersect');
  if(defined){assert.equal(dot(sub(q.O,q[a]),n),0);assert(!zero(n));assert.notEqual(dot(d,n),0);}
  assert.deepEqual(s.actual.foot,perpendicular?q.O.map(x=>x/90):null);
  for(const [name,p]of Object.entries(q))assert.deepEqual(s.points[name],p.map(x=>x/90));
  geometric++;
}
function finish(s,p,route){
  const original=copy(p),before=JSON.stringify(s);let state=M.start(s,p);assert(state);
  for(const [key,[reason]]of Object.entries(chains[route])){
    const snapshot=JSON.stringify(state),r=M.submit(s,p,state,key,reason);
    assert(r.passed);assert.equal(JSON.stringify(state),snapshot);state=r.state;
  }
  assert(state.complete);assert.equal(state.accepted.length,Object.keys(chains[route]).length);
  assert.equal(JSON.stringify(s),before);assert.deepEqual(p,original);executions++;return state;
}
for(const frame of frames)for(const orientation of [0,1,2])for(const s of range)for(const a of range)for(const h of range)for(const shift of [-2,0,2])for(const variant of tetraVariants){
  const scene=M.build({task:'tetra',variant,frame,orientation,s,a,h,shift}),q=scene.qpoints;
  const defined=variant!=='collapsed',perp=['given','withheldA','withheldD'].includes(variant);
  checkShape(scene,defined,perp);
  assert.equal(square(sub(q.C,q.B)),4*s*s*8100);
  if(!['unequalA'].includes(variant))assert.equal(square(sub(q.A,q.B)),(s*s+a*a)*8100);
  if(variant==='unequalA')assert.equal(square(sub(q.A,q.B))-square(sub(q.A,q.C)),2*s*8100);
  if(variant==='unequalD')assert.equal(square(sub(q.D,q.B))-square(sub(q.D,q.C)),2*s*8100);
  assert.equal(scene.actual.first,variant!=='unequalA');assert.equal(scene.actual.second,variant!=='unequalD');
  const p={...tetraPlan,shape:yesNo(defined),first:yesNo(!['withheldA','unequalA'].includes(variant)),second:yesNo(!['withheldD','unequalD'].includes(variant)),eligible:yesNo(variant==='given')};
  const g=M.gradePlan(scene,p);assert(g.passed);assert.equal(g.canProve,variant==='given');confirmedAnalyses++;
  if(variant==='given'){
    finish(scene,p,'tetra');const reversed={...p,line1:'DO',line2:'AO'};assert(M.gradePlan(scene,reversed).passed);finish(scene,reversed,'tetra');
  }else{assert.equal(M.start(scene,p),null);assert.equal(M.definition(scene,p),null);assert.equal(M.submit(scene,p,null,'finish','g3').type,'plan');}
}
for(const frame of frames)for(const orientation of [0,1,2])for(const w of range)for(const h of range)for(const variant of boxVariants){
  const scene=M.build({task:'box',variant,frame,orientation,w,h}),q=scene.qpoints,defined=variant!=='collapsed',perp=['given','withheldSquare','withheldNormal'].includes(variant);
  checkShape(scene,defined,perp);
  const depth=variant==='rectangle'?w+1:w;
  assert.equal(square(sub(q.B,q.A)),w*w*8100);assert.equal(square(sub(q.C,q.B)),depth*depth*8100);
  assert.equal(dot(sub(q.D,q.B),sub(q.C,q.A)),(depth*depth-w*w)*8100);
  assert.equal(scene.actual.first,variant!=='rectangle');assert.equal(scene.actual.second,!['slanted','collapsed'].includes(variant));
  for(const aux of ['AA1','CC1','OO1']){
    const p={...boxPlan(aux),shape:yesNo(defined),first:yesNo(!['withheldSquare','rectangle'].includes(variant)),second:yesNo(!['withheldNormal','slanted','collapsed'].includes(variant)),eligible:yesNo(variant==='given')};
    const g=M.gradePlan(scene,p);assert(g.passed);assert.equal(g.canProve,variant==='given');confirmedAnalyses++;
    if(variant==='given'){
      const view=M.preview(scene,p),at=aux==='AA1'?'A':aux==='CC1'?'C':'O';
      assert.deepEqual(view.intersection,q[at].map(x=>x/90));assert.deepEqual(view.contained,[true,true]);assert.deepEqual(view.perpendicular,[true,true]);assert.equal(view.pairRelation,'intersect');
      if(aux!=='OO1'){assert(!Object.hasOwn(view.points,'O'));assert.notDeepEqual(view.intersection,scene.actual.foot);}
      finish(scene,p,aux);
      // Reversing the two reference roles is equally valid; A/C may optionally locate O.
      for(const point of aux==='OO1'?['diagonalIntersection']:['notNeeded','diagonalIntersection']){
        const reverse={...p,point,line1:aux,line2:'AC'};assert(M.gradePlan(scene,reverse).passed);finish(scene,reverse,aux);
      }
    }else assert.equal(M.start(scene,p),null);
  }
}
assert.equal(geometric,4860);assert.equal(confirmedAnalyses,5832);assert.equal(executions,2106);
// Direct independently written coordinates check basis, scaling, labels and orientation.
assert.deepEqual(M.build({task:'tetra',frame:'spatial',s:2,a:2,h:2,shift:-2}).qpoints,{O:[0,0,0],B:[-20,-160,80],C:[20,160,-80],A:[160,20,80],D:[-80,-100,-220]});
const tilted=M.build({task:'box',frame:'tilted',w:2,h:3}).qpoints;
assert.deepEqual(tilted.B,[108,144,0]);assert.deepEqual(tilted.C,[-36,252,0]);assert.deepEqual(tilted.O,[-18,126,0]);assert.deepEqual(tilted.O1,[-18,126,270]);
assert.deepEqual(M.build({task:'box',frame:'tilted',orientation:1,w:2,h:3}).qpoints.B,[144,0,108]);

const canonical=M.build(),canonicalPlan={...tetraPlan};
for(const [key,values]of Object.entries({goal:['','parallel','contained',null],targetLine:['AD','AO',''],targetPlane:['ABC','BCD',''],shape:['no',''],first:['no',''],second:['no',''],point:['midAD','vertexB',''],line1:['DO','AD','BC','__proto__','toString',''],line2:['AO','AD','BC','__proto__',''],eligible:['no','']}))for(const value of values){
  const p={...canonicalPlan,[key]:value};assert(!M.gradePlan(canonical,p).passed);assert.equal(M.start(canonical,p),null);rejections++;
}
for(const p of [null,[],{},'x',{...canonicalPlan,line1:{}}]){assert(!M.gradePlan(canonical,p).passed);assert.equal(M.start(canonical,p),null);rejections++;}
for(const p of [null,[],{task:'x'},{frame:'__proto__'},{orientation:'0'},...['',NaN,Infinity,-1,1,5,2.5,'3'].map(s=>({s})),{shift:1}]){assert.throws(()=>M.build(p),RangeError);rejections++;}
const bs=M.build({task:'box'});
for(const p of [{...boxPlan('OO1'),point:'notNeeded'},{...boxPlan('AA1'),point:'midAB'},{...boxPlan('OO1'),point:'vertexA'},{...boxPlan('AA1'),line2:'BB1'},{...boxPlan('AA1'),line2:'BD'}]){assert(!M.gradePlan(bs,p).passed);assert.equal(M.start(bs,p),null);rejections++;}
// Incorrect O really moves the attempted auxiliary, rather than relabelling the answer.
const wrong=M.preview(bs,{...boxPlan('OO1'),point:'midAB'});
assert.deepEqual(wrong.points.O,[1.5,0,0]);assert.deepEqual(wrong.points.O1,[1.5,0,3]);assert.deepEqual(wrong.contained,[true,false]);assert.equal(wrong.pairRelation,'skew');
const wrongT=M.preview(canonical,{...canonicalPlan,point:'midAD'});
assert.deepEqual(wrongT.points.O,[0,1.5,1.5]);assert.equal(wrongT.planeDefined,false);assert.equal(wrongT.pairRelation,'coincident');

function* permutations(a){if(!a.length){yield [];return;}for(let i=0;i<a.length;i++)for(const tail of permutations(a.slice(0,i).concat(a.slice(i+1))))yield [a[i],...tail];}
const counts={};
for(const [route,chain]of Object.entries(chains)){
  const scene=route==='tetra'?canonical:bs,p=route==='tetra'?canonicalPlan:boxPlan(route);let legal=0,all=0;
  for(const order of permutations(Object.keys(chain))){
    let state=M.start(scene,p),valid=true;const seen=new Set();
    for(const key of order){const [reason,needs]=chain[key],expected=needs.every(n=>seen.has(n)),before=copy(state),r=M.submit(scene,p,state,key,reason);assert.equal(r.passed,expected);assert.deepEqual(state,before);if(!expected){assert.equal(r.type,'dependency');valid=false;break;}state=r.state;seen.add(key);}
    if(valid){assert(state.complete);legal++;}all++;
  }
  counts[route]={all,legal};
  let state=M.start(scene,p);
  for(const [key,[reason]]of Object.entries(chain)){
    for(const wrongReason of ['picture','target','reverse','onePerp','sameFoot','isoA','isoD','square','boxGiven','normalDefinition','planePoints','nondegenerate','diagonalPlane','planeParallelConstruction','parallelRight','g3'].filter(r=>r!==reason)){
      const before=copy(state),r=M.submit(scene,p,state,key,wrongReason);assert(!r.passed);assert.equal(r.type,'reason');assert.deepEqual(r.state,before);assert.deepEqual(state,before);rejections++;
    }
    state=M.submit(scene,p,state,key,reason).state;assert.equal(M.submit(scene,p,state,key,reason).type,'duplicate');
  }
  const root=route==='tetra'?'first':'vertical',undo=M.undo(scene,p,state,root);
  const removed=new Set([root]);let change=true;while(change){change=false;for(const [key,[,needs]]of Object.entries(chain))if(!removed.has(key)&&needs.some(n=>removed.has(n))){removed.add(key);change=true;}}
  assert.deepEqual(undo.accepted.map(r=>r.key),state.accepted.filter(r=>!removed.has(r.key)).map(r=>r.key));assert(!undo.complete);assert(state.complete);
}
assert.deepEqual(counts,{tetra:{all:120,legal:24},AA1:{all:720,legal:60},CC1:{all:720,legal:60},OO1:{all:5040,legal:120}});
let complete=finish(bs,boxPlan('OO1'),'OO1');
assert.equal(M.submit(M.build({task:'box',w:4}),boxPlan('OO1'),complete,'finish','g3').type,'stale');
assert.equal(M.submit(bs,boxPlan('CC1'),complete,'finish','g3').type,'stale');
for(const state of [null,{}, {...copy(complete),accepted:[null]}, {...copy(complete),accepted:[{key:'__proto__',reason:'g3'}]}, {...copy(complete),complete:false}])assert.equal(M.submit(bs,boxPlan('OO1'),state,'finish','g3').type,'stale');
const mutable=copy(M.start(canonical,canonicalPlan)),input=copy(canonicalPlan);M.submit(canonical,input,mutable,'first','picture');assert(!Object.isFrozen(mutable));assert(!Object.isFrozen(mutable.accepted));assert(!Object.isFrozen(input));
M.submit(canonical,input,mutable,'first','isoA');assert(!Object.isFrozen(mutable));assert.equal(mutable.accepted.length,0);
assert(Object.isFrozen(canonical.points.A));assert.throws(()=>{canonical.points.A[0]=100;},TypeError);
console.log('Space application product:',geometric,'independent geometry cases,',confirmedAnalyses,'correct condition/construction analyses,',executions,'completed route executions;',rejections,'wrong field/reason/window rejections. All 120/720/720/5040 orders independently checked; legal 24/60/60/120, actual selected auxiliary/optional O, intersection versus foot, honest degeneracy, transitive undo, stale signatures and input immutability passed. Not open-proof or whole-curriculum evidence.');
