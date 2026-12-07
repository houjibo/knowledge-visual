const assert=require('node:assert/strict'),M=require('../math/high/assets/vector-context-model');
const normZero=v=>v.map(x=>x===0?0:x),eq=(a,b)=>assert.deepEqual(normZero(a),normZero(b));
const plus=(a,b)=>a.map((x,i)=>x+b[i]),minus=(a,b)=>a.map((x,i)=>x-b[i]);
const dirs=[['zero',0,0],['E',1,0],['NE',1,1],['N',0,1],['NW',-1,1],['W',-1,0],['SW',-1,-1],['S',0,-1],['SE',1,-1]];
const quantities=dirs.flatMap(([d,x,y])=>(d==='zero'?[0]:[1,2,3,4]).map(n=>({d,n,v:[x*n,y*n],diag:x!==0&&y!==0})));
assert.equal(quantities.length,33);assert.equal(new Set(quantities.map(x=>JSON.stringify(normZero(x.v)))).size,33);
const dir=v=>v[0]===0?(v[1]===0?'zero':v[1]>0?'N':'S'):v[1]===0?(v[0]>0?'E':'W'):(v[1]>0?'N':'S')+(v[0]>0?'E':'W');
function within(s,extra){const f=extra||s.fit;for(const p of s.points){const x=180+(p[0]-f.cx)*f.unit,y=150-(p[1]-f.cy)*f.unit;assert.ok(x>=50-1e-8&&x<=310+1e-8&&y>=50-1e-8&&y<=250+1e-8);}}
function correct(s,model,solution){const before=JSON.stringify(s),a=JSON.stringify(model),b=JSON.stringify(solution);assert.equal(M.gradeModel(s,model).ok,true);assert.equal(M.gradeSolution(s,solution).ok,true);assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(model),a);assert.equal(JSON.stringify(solution),b);}
const stringValues=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,String(v)]));let route=0,force=0,zeroR=0,zeroPath=0,equalDistance=0;
for(const origin of ['zero','shift'])for(const u of quantities)for(const v of quantities){
 const o=origin==='zero'?[0,0]:[1.5,-.5],R=plus(u.v,v.v),D=R[0]**2+R[1]**2,p=(u.diag?0:u.n)+(v.diag?0:v.n),q=(u.diag?u.n:0)+(v.diag?v.n:0),isZero=R.every(x=>x===0),isStill=p===0&&q===0;
 if(isZero)zeroR++;if(isStill)zeroPath++;
 // Exact independent triangle inequality equality: collinear, nonnegative dot product.
 if(u.v[0]*v.v[1]===u.v[1]*v.v[0]&&u.v[0]*v.v[0]+u.v[1]*v.v[1]>=0)equalDistance++;
 for(const kind of ['route','force']){
  const raw={kind,origin,d1:u.d,n1:u.n,d2:v.d,n2:v.n},copy=JSON.stringify(raw),s=M.snapshot(raw);assert.equal(s.ok,true);assert.equal(JSON.stringify(raw),copy);eq(s.u,u.v);eq(s.v,v.v);eq(s.R,R);eq(s.E,plus(o,R));assert.equal(s.D,D);assert.ok(D<=128);assert.equal(s.dir,dir(R));assert.equal(s.unit,kind==='route'?'km':'N');within(s);
  const model=stringValues({object:kind==='route'?'displacement':'force',unit:kind==='route'?'km':'N',axes:'eastNorth',assumption:kind==='route'?'fiction':'pointInertial',u1x:u.v[0],u1y:u.v[1],u2x:v.v[0],u2y:v.v[1],relation:'sum'});
  const solution=stringValues({rx:R[0],ry:R[1],normD:D,direction:dir(R),...(kind==='route'?{ex:o[0]+R[0],ey:o[1]+R[1],pathP:p,pathQ:q,interpret:isStill?'noWalk':isZero?'returned':'moved'}:{bx:-R[0],by:-R[1],current:isZero?'zero':'nonzero',interpret:'balance'})});correct(s,model,solution);
  const preview=M.preview(s,model);assert.equal(preview.ok,true);within(s,preview.fit);eq(preview.segments[0].a,o);eq(preview.segments[0].b,plus(o,u.v));eq(preview.segments[1].a,kind==='route'?plus(o,u.v):o);eq(preview.segments[1].b,kind==='route'?plus(o,R):plus(o,v.v));eq(preview.segments[2].b,plus(o,R));
  if(kind==='route'){assert.equal(s.p,p);assert.equal(s.q,q);assert.equal(s.interpret,solution.interpret);eq(s.source[1].a,plus(o,u.v));eq(s.source[1].b,plus(o,R));route++;}
  else{eq(s.balance,R.map(x=>-x));eq(plus(R,s.balance),[0,0]);eq(s.source[1].a,o);eq(s.source[1].b,plus(o,v.v));force++;}
 }
}
assert.equal(route,2178);assert.equal(force,2178);assert.equal(zeroR,66);assert.equal(zeroPath,2);assert.equal(equalDistance,386);
const points=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)points.push([x,y]);let degenerate=0,triangles=0;
for(const A of points)for(const B of points)for(const C of points){
 const raw={kind:'midline',ax:A[0],ay:A[1],bx:B[0],by:B[1],cx:C[0],cy:C[1]},cross=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
 if(cross===0){degenerate++;for(const origin of ['zero','shift']){const s=M.snapshot({...raw,origin});assert.equal(s.ok,false);assert.match(s.message,/共线或重合/);}continue;}
 for(const origin of ['zero','shift']){
  const o=origin==='zero'?[0,0]:[1.5,-.5],a=plus(A,o),b=plus(B,o),c=plus(C,o),midM=a.map((x,i)=>(x+b[i])/2),midN=a.map((x,i)=>(x+c[i])/2),r=minus(C,B).map(x=>x/2),s=M.snapshot({...raw,origin});assert.equal(s.ok,true);assert.equal(s.unit,'u');eq(s.A,a);eq(s.B,b);eq(s.C,c);eq(s.M,midM);eq(s.N,midN);eq(s.R,r);eq(s.BC,minus(C,B));assert.notDeepEqual(s.BC,[0,0]);assert.equal(s.cross,cross);within(s);
  eq(s.reference[0].a,midM);eq(s.reference[0].b,midN);assert.ok(s.source.every(x=>x.arrow===false));
  const model=stringValues({object:'midpoints',unit:'u',axes:'cartesian',assumption:'triangle',mx:midM[0],my:midM[1],nx:midN[0],ny:midN[1],relation:'difference',halves:'bothHalf'}),solution=stringValues({rx:r[0],ry:r[1],coefficient:'2/4',interpret:'parallelHalf',reason:'subtractHalves'});
  correct(s,model,solution);const preview=M.preview(s,model);eq(preview.segments[3].a,midM);eq(preview.segments[3].b,midN);within(s,preview.fit);triangles++;
 }
}
assert.equal(degenerate,12049);assert.equal(triangles,211200);
// Each semantic distractor and every numeric answer independently fail, without correction.
for(const [kind,preset]of [['route','route34'],['route','return'],['route','noWalk'],['force','force34'],['force','forceCancel'],['midline','triangle']]){
 const s=M.snapshot({...M.presets[preset],origin:'shift'}),fields=M.schemas(s),answer=phase=>Object.fromEntries(fields[phase].map(f=>[f.id,f.choices?f.expected:String(f.n)])),model=answer('model'),solution=answer('solution');correct(s,model,solution);
 for(const phase of ['model','solution'])for(const f of fields[phase]){
  const grade=phase==='model'?M.gradeModel:M.gradeSolution,base=answer(phase);
  if(f.choices)for(const bad of ['',...Object.keys(f.choices).filter(k=>k!==f.expected)]){const a={...base,[f.id]:bad},before=JSON.stringify(a),r=grade(s,a);assert.equal(r.ok,false);assert.equal(r.field,f.id);assert.equal(JSON.stringify(a),before);}
  else for(const bad of ['',String(f.n+1),'1/0','1e0','NaN','257','.00001']){const a={...base,[f.id]:bad},r=grade(s,a);assert.equal(r.ok,false);assert.equal(r.field,f.id);assert.equal(a[f.id],bad);}
 }
 const huge={...model,...(kind==='midline'?{mx:'256',my:'-256',nx:'1/3',ny:'0'}:{u1x:'256',u1y:'-256',u2x:'1/3',u2y:'0'})},p=M.preview(s,huge);assert.equal(p.ok,true);within(s,p.fit);for(const seg of p.segments)for(const q of [seg.a,seg.b]){const x=180+(q[0]-p.fit.cx)*p.fit.unit,y=150-(q[1]-p.fit.cy)*p.fit.unit;assert.ok(x>=49.99&&x<=310.01&&y>=49.99&&y<=250.01);}
}
// Deliberate wrong models with the same correct final result remain wrong.
const routeS=M.snapshot({...M.presets.route34,origin:'zero'}),routeModel={object:'displacement',unit:'km',axes:'eastNorth',assumption:'fiction',relation:'sum',u1x:'2',u1y:'1',u2x:'1',u2y:'3'};
assert.equal(M.gradeModel(routeS,routeModel).field,'u1x');eq(M.preview(routeS,routeModel).segments[2].b,[3,4]);
const midS=M.snapshot({...M.presets.triangle,origin:'zero'}),midModel={object:'midpoints',unit:'u',axes:'cartesian',assumption:'triangle',relation:'reverse',halves:'bothHalf',mx:'0',my:'-1',nx:'-1',ny:'1'};assert.equal(M.gradeModel(midS,midModel).field,'relation');
for(const x of ['',null,undefined,[],{},'Infinity','NaN','1/0','1/-2','1/10000','1.00001','10000','0x10','1e0','256.0001'])assert.equal(M.parse(x),null,String(x));
for(const [x,n]of [['−3/2',-1.5],['－.5',-.5],['2/4',.5],['128',128],['256',256],['-0.0000',0]])assert.equal(M.equals(M.parse(x),n),true);
for(const origin of ['',null,'constructor'])assert.equal(M.snapshot({...M.presets.route34,origin}).ok,false);
for(const kind of ['',null,'constructor','__proto__','toString'])assert.equal(M.snapshot({...M.presets.route34,kind,origin:'zero'}).ok,false);
for(const k of ['ax','ay','bx','by','cx','cy'])for(const bad of ['',[],{},null,'.5','4','-4','1e0','1/2'])assert.equal(M.snapshot({...M.presets.triangle,origin:'zero',[k]:bad}).field,k);
for(const i of [1,2]){for(const bad of ['',null,'__proto__','constructor'])assert.equal(M.snapshot({...M.presets.route34,origin:'zero',['d'+i]:bad}).field,'d'+i);for(const bad of ['',null,'0','5','1.5','1e0'])assert.equal(M.snapshot({...M.presets.route34,origin:'zero',['n'+i]:bad}).field,'n'+i);assert.equal(M.snapshot({...M.presets.noWalk,origin:'zero',['n'+i]:1}).field,'n'+i);}
assert.equal(M.preview(routeS,{}).ok,false);assert.equal(M.preview(null,{}).ok,false);assert.equal(M.gradeModel(null,{}).ok,false);assert.equal(M.gradeSolution(null,{}).ok,false);
console.log(`Context product: ${route} routes + ${force} concurrent-force cases, ${triangles} translated nondegenerate triangles; ${degenerate} degenerates rejected at both translations. Independent integer/half-coordinate answers, semantic distractors, coincidentally correct sums, exact fractions, actual path geometry/common fits and immutability passed.`);
