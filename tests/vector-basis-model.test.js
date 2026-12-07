const assert=require('node:assert/strict');const M=require('../math/high/assets/vector-basis-model');
const base={origin:'zero',e1x:2,e1y:1,e2x:1,e2y:2,tx:4,ty:-1};
// Independent Number integer expansions and cross-multiplied rational identities. The bounded integer determinants are exact.
const val=r=>Number(r.n)/Number(r.d),cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function checkCombination(s,p,a,b,t){for(let i=0;i<2;i++)assert.equal(p[0].n*BigInt(a[i])*p[1].d+p[1].n*BigInt(b[i])*p[0].d,BigInt(t[i])*p[0].d*p[1].d);}
function expectPoint(p,x,y){assert.ok(Math.abs(val(p.x)-x)<1e-10);assert.ok(Math.abs(val(p.y)-y)<1e-10);}
let counts={one:0,none:0,many:0},origins=0,trials=0;
for(let ax=-3;ax<=3;ax++)for(let ay=-3;ay<=3;ay++)for(let bx=-3;bx<=3;bx++)for(let by=-3;by<=3;by++)for(let tx=-4;tx<=4;tx++)for(let ty=-4;ty<=4;ty++){
 const a=[ax,ay],b=[bx,by],t=[tx,ty],d=ax*by-ay*bx,rank=d!==0?2:a.some(n=>n!==0)||b.some(n=>n!==0)?1:0,w=a.some(n=>n!==0)?a:b,inSpan=rank===2||rank===0?rank===2||tx===0&&ty===0:cross(w,t)===0,expected=d!==0?'one':inSpan?'many':'none';
 const s=M.snapshot({...base,e1x:ax,e1y:ay,e2x:bx,e2y:by,tx,ty});assert.equal(s.ok,true);assert.equal(s.rank,rank);assert.equal(s.det,d);assert.equal(s.basis,d!==0);assert.equal(s.classification,expected);counts[expected]++;
 if(d!==0){assert.equal(s.solution[0].n*BigInt(d),BigInt(tx*by-ty*bx)*s.solution[0].d);assert.equal(s.solution[1].n*BigInt(d),BigInt(ax*ty-ay*tx)*s.solution[1].d);assert.ok(Math.abs(val(s.solution[0]))<=24&&Math.abs(val(s.solution[1]))<=24);}
 if(expected!=='none'){
  checkCombination(s,s.solution,a,b,t);assert.equal(M.coefficient(M.format(s.solution[0]))!==null,true);assert.equal(M.coefficient(M.format(s.solution[1]))!==null,true);
  const preview=M.trial(s,s.solution.map(M.format));assert.equal(preview.ok,true);assert.equal(preview.match,true);expectPoint(preview.end,tx,ty);for(let side of ['left','right']){const segs=preview[side];expectPoint(segs[0].a,0,0);expectPoint(segs[1].a,val(segs[0].b.x),val(segs[0].b.y));expectPoint(segs[1].b,tx,ty);for(const seg of segs){assert.equal(seg.zero,M.same(seg.a,seg.b));}}
  if(expected==='many'){checkCombination(s,s.alternative,a,b,t);assert.ok(!M.eq(s.solution[0],s.alternative[0])||!M.eq(s.solution[1],s.alternative[1]));assert.equal(M.trial(s,s.alternative.map(M.format)).match,true);}
  // Translation changes actual points, never the free-vector result or exact coefficients.
  const shifted=M.snapshot({...s.config,origin:'shift'}),q=M.trial(shifted,s.solution.map(M.format));assert.deepEqual(shifted.solution,s.solution);expectPoint(q.end,1.5+tx,-.5+ty);assert.equal(q.match,true);origins++;trials++;
 }else{assert.equal(s.solution,null);assert.equal(s.alternative,null);}
}
assert.deepEqual(counts,{one:171072,none:21328,many:2081});
for(const [raw,n,d]of [['0',0n,1n],['-0.0000',0n,1n],['1/2',1n,2n],['−1/2',-1n,2n],['－.5',-1n,2n],['2/4',1n,2n],['-.5',-1n,2n],['+001.2500',5n,4n],['100',100n,1n],['-100.0000',-100n,1n],['1/9999',1n,9999n],['9999/100',9999n,100n]])assert.deepEqual(M.coefficient(raw),{n,d});
for(const raw of ['', ' ',null,undefined,0,true,{},[],'NaN','Infinity','1e-3','1/0','1/-2','1/10000','100.0001','10000/9999','0.00001','1..2','1/2/3','1 / 2','0'.repeat(30)])assert.equal(M.coefficient(raw),null,String(raw));
for(const k of ['e1x','e1y','e2x','e2y','tx','ty'])for(const v of ['',null,undefined,NaN,Infinity,true,{},[],.1,5,-5])assert.equal(M.snapshot({...base,[k]:v}).ok,false);
for(const origin of ['',null,'__proto__','constructor','other'])assert.equal(M.snapshot({...base,origin}).ok,false);
function answers(s){return{classification:s.classification,basis:s.basis?'yes':'no',lambda:s.solution?M.format(s.solution[0]):'',mu:s.solution?M.format(s.solution[1]):'',lambda2:s.alternative?M.format(s.alternative[0]):'',mu2:s.alternative?M.format(s.alternative[1]):'',caseReason:s.rank===2?'independent':s.rank===0?(s.classification==='many'?'zeroReach':'zeroMiss'):s.classification==='many'?'onLine':'offLine',premise:'noncollinear',equation:'difference',proof:'contradiction'};}
for(const p of Object.values(M.presets))for(const origin of ['zero','shift']){
 const raw={...base,...p,origin},s=M.snapshot(raw),a=answers(s),before=structuredClone(s);assert.equal(M.grade(s,a).ok,true);
 for(const k of ['classification','basis','caseReason','premise','equation','proof'])for(const v of ['',null,'__proto__','wrong'])assert.equal(M.grade(s,{...a,[k]:v}).ok,false);
 for(const v of Object.keys(M.caseReasons))if(v!==a.caseReason)assert.equal(M.grade(s,{...a,caseReason:v}).ok,false);
 for(const v of Object.keys(M.equations))if(v!==a.equation)assert.equal(M.grade(s,{...a,equation:v}).ok,false);
 for(const v of Object.keys(M.proofReasons))if(v!==a.proof)assert.equal(M.grade(s,{...a,proof:v}).ok,false);
 if(s.classification==='none'){for(const v of ['0','1/2',0,{},[]])assert.equal(M.grade(s,{...a,lambda:v}).ok,false);}
 else{assert.equal(M.grade(s,{...a,lambda:''}).ok,false);assert.equal(M.grade(s,{...a,lambda:'99',mu:'98'}).ok,99*raw.e1x+98*raw.e2x===raw.tx&&99*raw.e1y+98*raw.e2y===raw.ty);if(s.classification==='many')assert.equal(M.grade(s,{...a,lambda2:a.lambda,mu2:a.mu}).ok,false);}
 const q=M.trial(s,['.5','-.25']);assert.equal(q.ok,true);const x=.5*raw.e1x-.25*raw.e2x,y=.5*raw.e1y-.25*raw.e2y;expectPoint(q.result,x,y);expectPoint(q.residual,raw.tx-x,raw.ty-y);assert.equal(q.match,x===raw.tx&&y===raw.ty);
 const f=M.fit(s,q);for(const point of [s.o,s.target,...[...q.left,...q.right].flatMap(seg=>[seg.a,seg.b])]){const x=180+(val(point.x)-f.cx)*f.unit,y=150-(val(point.y)-f.cy)*f.unit;assert.ok(x>=40-1e-8&&x<=320+1e-8&&y>=40-1e-8&&y<=260+1e-8);}
 assert.deepEqual(s,before);assert.equal(M.trial(s,['1/0','0']).ok,false);assert.equal(M.trial(s,[]).ok,false);assert.equal(M.trial(s,null).ok,false);assert.equal(M.trial(s,new Array(2)).ok,false);
}
const equalFractions=M.snapshot({...base,...M.presets.parallelIn});assert.equal(M.grade(equalFractions,{...answers(equalFractions),lambda:'1/2',mu:'5/4',lambda2:'2/4',mu2:'10/8'}).ok,false);
assert.equal(M.grade(null,{}).ok,false);assert.equal(M.grade(M.snapshot(base),null).ok,false);
console.log('Vector basis product model:194481 independent geometry classifications',counts,';',trials,'canonical paths and',origins,'translated paths; exact witnesses, rational format/invalid windows, residuals, all wrong reasons and immutable grading passed.');
