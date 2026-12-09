const assert=require('node:assert/strict');
const M=require('../math/high/assets/plane-perpendicular-criterion-model.js');
const expected={standard:['11','perpendicular','A','foot',true],middle:['11','perpendicular','U','foot',true],reverse:['11','perpendicular','A','foot',true],tilted:['11','perpendicular','A','foot',true],'outside-true':['01','perpendicular','D','foot',false],'outside-false':['01','parallel','A','foot',false],'not-perp-true':['10','perpendicular',null,'none',false],'not-perp-false':['10','intersect','A','obliqueIntersection',true],'parallel-line':['10','perpendicular',null,'none',false],'oblique-line':['10','perpendicular','A','obliqueIntersection',false],'parallel-planes':['10','parallel',null,'none',false],'coincident-planes':['10','coincident',null,'none',false],'bad-a':['00','perpendicular',null,'none',false],'bad-alpha':['01','undefined','A','foot',false],'bad-beta':['10','undefined',null,'none',false],'neither-true':['00','perpendicular',null,'none',false],'neither-false':['00','parallel',null,'none',false]};
const reasons={different:'different',foot:'foot',intersection:'planeFact',construct:'construction',aPerpC:'definitionC',aPerpM:'definitionM',dihedral:'dihedral',finish:'definition'};
const deps={different:[],foot:[],intersection:['different','foot'],construct:['intersection'],aPerpC:['intersection'],aPerpM:['construct'],dihedral:['construct','aPerpC','aPerpM'],finish:['dihedral']};
const rule={contained:'in',perpendicular:'plane',conclusion:'perpendicular'};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
function raw(key,l,w,h){
 const points={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
 if(key==='middle')Object.assign(points,{U:[l/2,0,0],V:[l/2,0,h]});
 if(key==='tilted')Object.assign(points,{E:[l,l,0],F:[l,l,h],T:[-h,-h,h],J:[l,0,l],K:[0,w,w],L:[l,w,l+w]});
 if(['bad-alpha','bad-beta'].includes(key))points.M=[l/2,0,0];
 const ends={middle:['U','V'],reverse:['A1','A'],tilted:['A','T'],'outside-true':['D','D1'],'not-perp-true':['A','B'],'not-perp-false':['A','D1'],'parallel-line':['A1','B1'],'oblique-line':['A','B1'],'parallel-planes':['A1','B1'],'coincident-planes':['A','B'],'bad-a':['A','A'],'neither-true':['D','C'],'neither-false':['A','B']}[key]||['A','A1'];
 let alpha={n:[0,1,0],rhs:0};
 if(['outside-false','parallel-planes','neither-false'].includes(key))alpha={n:[0,0,1],rhs:h};
 if(key==='coincident-planes')alpha={n:[0,0,1],rhs:0};
 if(key==='not-perp-false')alpha={n:[0,h,-w],rhs:0};
 if(key==='tilted')alpha={n:[1,-1,0],rhs:0};
 if(key==='bad-alpha')alpha=null;
 const beta=key==='bad-beta'?null:key==='tilted'?{n:[-1,-1,1],rhs:0}:{n:[0,0,1],rhs:0};
 return {points,ends,alpha,beta};
}
function answers(key){const[bits,relation]=expected[key];return{aContained:bits[0]==='1'?'yes':'no',aPerpBeta:bits[1]==='1'?'yes':'no',canApply:bits==='11'?'yes':'no',relation};}
let configurations=0,valid=0,intersections=0,feet=0,cuts=0,auxiliaries=0,frames=0,right=0;
for(const[key,[bits,relation,O,kind,frame]]of Object.entries(expected))for(const axis of ['xy','yz','zx'])for(const l of [2,3,4])for(const w of [2,3,4])for(const h of [2,3,4]){
 const config={caseKey:key,orientation:axis,l,w,h},before=JSON.stringify(config),s=M.build(config),r=raw(key,l,w,h),unrotate=p=>axis==='xy'?p:axis==='yz'?[p[1],p[2],p[0]]:[p[2],p[0],p[1]];
 assert.equal(JSON.stringify(config),before);assert.equal(Object.isFrozen(config),false);assert.ok(Object.isFrozen(s)&&Object.isFrozen(s.points));config.l=9;
 assert.deepEqual(Object.fromEntries(Object.entries(s.points).map(([n,p])=>[n,unrotate(p)])),r.points);
 assert.equal(Object.values(s.conditions).map(Number).join(''),bits);assert.equal(s.canApply,bits==='11');assert.equal(s.relation,relation);assert.equal(s.pointKind,kind);assert.equal(s.validFrame,frame);
 assert.equal(!!s.alpha,!!r.alpha);assert.equal(!!s.beta,!!r.beta);assert.equal(!!s.a,key!=='bad-a');assert.equal(s.O===null,O===null);if(O)assert.deepEqual(unrotate(s.O),r.points[O]);
 if(s.a){assert.deepEqual(unrotate(s.a.p),r.points[r.ends[0]]);assert.deepEqual(unrotate(s.a.q),r.points[r.ends[1]]);assert.ok(Math.hypot(...s.a.math.d)>0);}
 for(const[k,plane]of [['alpha',r.alpha],['beta',r.beta]])if(plane){
  assert.ok(cross(unrotate(s[k].math.n),plane.n).every(v=>v===0));
  for(const p of s[k].patch)assert.equal(dot(plane.n,unrotate(p)),plane.rhs);
 }
 assert.equal(!!s.c,['perpendicular','intersect'].includes(relation));
 if(s.c){cuts++;assert.ok(Math.hypot(...s.c.math.d)>0);for(const p of [s.c.p,s.c.q]){assert.equal(dot(r.alpha.n,unrotate(p)),r.alpha.rhs);assert.equal(dot(r.beta.n,unrotate(p)),r.beta.rhs);}}
 const hasM=['standard','middle','reverse','tilted','not-perp-false','oblique-line'].includes(key);assert.equal(!!s.m,hasM);
 if(s.m){auxiliaries++;assert.deepEqual(s.m.p,s.O);assert.ok(Math.hypot(...s.m.math.d)>0);for(const p of [s.m.p,s.m.q])assert.equal(dot(r.beta.n,unrotate(p)),r.beta.rhs);assert.equal(dot(s.c.math.d,s.m.math.d),0);assert.equal(dot(r.alpha.n,unrotate(s.O)),r.alpha.rhs);}
 const location=!O?'noUniquePoint':!r.alpha?'undefined':dot(r.alpha.n,r.points[O])===r.alpha.rhs?'on':'outside';assert.equal(s.OOnAlpha,location);
 for(const flip of ['none','beta']){
  const observation=M.observation(s,flip);
  if(!hasM){assert.equal(observation,null);continue;}
  assert.deepEqual(observation.anchor,s.O);near(Math.hypot(...observation.first),1);near(Math.hypot(...observation.second),1);assert.equal(observation.validFrame,frame);
  const expectedAngle=key==='not-perp-false'?Math.atan2(h,w)*180/Math.PI:90;near(observation.angle,flip==='none'?expectedAngle:180-expectedAngle);
  if(frame)near(observation.dihedralAngle,observation.angle);else assert.equal(observation.dihedralAngle,null);
  const direction=sub(r.points[r.ends[1]],r.points[r.ends[0]]),unit=direction.map(x=>x/Math.hypot(...direction));unrotate(observation.first).forEach((v,i)=>near(v,unit[i]));
 }
 assert.ok(M.judge(s,answers(key)).passed);assert.equal(M.start(s,answers(key),rule)!==null,bits==='11');
 if(key==='oblique-line'){assert.equal(M.observation(s).angle,90);assert.equal(s.validFrame,false);assert.notEqual(dot(s.a.math.d,s.c.math.d),0);}
 configurations++;valid+=s.canApply;intersections+=!!O;feet+=kind==='foot';frames+=frame;right+=frame&&key!=='not-perp-false';
}
assert.deepEqual({configurations,valid,intersections,feet,cuts,auxiliaries,frames,right},{configurations:1377,valid:324,intersections:729,feet:567,cuts:891,auxiliaries:486,frames:405,right:324});
for(const config of [null,[],{l:1},{l:2.5},{h:5},{w:NaN},{caseKey:'x'},{orientation:'x'}])assert.throws(()=>M.build(config),RangeError);
const s=M.build(),answer=answers('standard');assert.throws(()=>M.observation(s,'x'),RangeError);assert.equal(M.judge(s,{}).valid,false);assert.equal(M.judgeRule({}).valid,false);assert.equal(M.start(s,{},rule),null);
for(const[k,options]of Object.entries(M.ruleChoices))for(const[v]of options)assert.equal(M.judgeRule({...rule,[k]:v}).passed,v===rule[k]);
function* permutations(xs){if(!xs.length)yield[];else for(let i=0;i<xs.length;i++)for(const rest of permutations(xs.filter((_,j)=>j!==i)))yield[xs[i],...rest];}
const legal=[];let examined=0;
for(const order of permutations(Object.keys(deps))){
 const seen=new Set();let allowed=true,state=M.start(s,answer,rule),accepted=true;
 for(const key of order){if(!deps[key].every(k=>seen.has(k)))allowed=false;seen.add(key);if(accepted){const r=M.submit(s,answer,rule,state,key,reasons[key]);accepted=r.passed;state=r.state;}}
 assert.equal(accepted,allowed,order.join(','));if(allowed){assert.ok(state.complete);assert.equal(state.accepted.length,8);legal.push(order);}examined++;
}
assert.equal(examined,40320);assert.equal(legal.length,6);
for(const key of ['standard','middle','reverse','tilted'])for(const order of legal){const scene=M.build({caseKey:key});let state=M.start(scene,answers(key),rule);for(const k of order)state=M.submit(scene,answers(key),rule,state,k,reasons[k]).state;assert.ok(state.complete);}
let state=M.start(s,answer,rule);for(const key of Object.keys(reasons))for(const reason of ['target','reverse','picture','coordinates','oneLine','pointOnly','angleOnly']){const r=M.submit(s,answer,rule,state,key,reason);assert.equal(r.passed,false);assert.equal(r.state.accepted.length,0);}
for(const k of ['intersection','construct','aPerpC','aPerpM','dihedral','finish'])assert.equal(M.submit(s,answer,rule,state,k,reasons[k]).type,'dependency');
const caller={...state,accepted:[]};M.submit(s,answer,rule,caller,'foot','foot');assert.equal(Object.isFrozen(caller),false);assert.equal(Object.isFrozen(caller.accepted),false);assert.deepEqual(caller.accepted,[]);
for(const k of legal[0])state=M.submit(s,answer,rule,state,k,reasons[k]).state;
assert.equal(M.submit(s,answer,rule,state,'finish','definition').type,'duplicate');
assert.deepEqual(M.undo(s,answer,rule,state,'different').accepted.map(r=>r.key),['foot']);
assert.deepEqual(new Set(M.undo(s,answer,rule,state,'aPerpC').accepted.map(r=>r.key)),new Set(['different','foot','intersection','construct','aPerpM']));
assert.deepEqual(new Set(M.undo(s,answer,rule,state,'construct').accepted.map(r=>r.key)),new Set(['different','foot','intersection','aPerpC']));
for(const bad of [{...state,signature:'old'},{...state,complete:false},{...state,accepted:[{key:'finish',reason:'definition'}]},{...state,accepted:[{key:'foot',reason:'target'}]}]){const snapshot=JSON.stringify(bad),r=M.submit(s,answer,rule,bad,'different','different');assert.equal(r.type,'stale');assert.equal(r.state.accepted.length,0);assert.equal(JSON.stringify(bad),snapshot);assert.equal(Object.isFrozen(bad),false);}
assert.equal(M.submit(M.build({h:3}),answer,rule,state,'different','different').type,'stale');assert.equal(M.submit(s,{...answer,aPerpBeta:'no'},rule,state,'finish','definition').state,null);
console.log('Plane perpendicular criterion: 1377 independent geometries/324 valid, 729 actual intersections/567 feet, 891 real cuts/486 auxiliary lines, 405 valid dihedral frames (324 right/81 oblique), 81 reference right angles rejected as dihedral; 40320 orders/6 legal, wrong reasons, exact sources, immutable/stale/forged state and transitive undo passed.');
