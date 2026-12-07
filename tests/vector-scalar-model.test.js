const assert=require('node:assert/strict'),M=require('../math/high/assets/vector-scalar-model');
const vectors=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)vectors.push([x,y]);const ticks=Array.from({length:13},(_,i)=>i-6);const counts={associative:0,scalarSum:0,vectorSum:0,missingTerm:0};
const plus=(a,b)=>a.map((x,i)=>x+b[i]),times=(v,k)=>v.map(x=>x*k===0?0:x*k),eq=(a,b)=>assert.deepEqual(a.map(x=>x===0?0:x),b.map(x=>x===0?0:x));
function verify(task,a,b,k,h,origin){
 const raw={task,origin,ax:a[0],ay:a[1],bx:b[0],by:b[1],lambda:k/2,mu:h/2},copy=JSON.stringify(raw),s=M.snapshot(raw),o=origin==='zero'?[0,0]:[1.5,-.5];assert.equal(s.ok,true);assert.equal(JSON.stringify(raw),copy);eq(s.o,o);
 const qL=task==='associative'?a.map(x=>x*k*h):task==='scalarSum'?a.map(x=>2*x*(k+h)):a.map((x,i)=>2*k*(x+b[i]));
 const qR=task==='associative'?a.map(x=>k*(h*x)):task==='scalarSum'?a.map(x=>2*k*x+2*h*x):a.map((x,i)=>2*k*x+(task==='vectorSum'?2*k*b[i]:4*b[i]));
 eq(s.L,qL.map(x=>x/4));eq(s.R,qR.map(x=>x/4));assert.equal(s.equal,task!=='missingTerm'||k===2||b.every(x=>x===0));assert.equal(s.law,task!=='missingTerm');
 const dLeft=task==='associative'?[times(a,k*h/4)]:task==='scalarSum'?[times(a,(k+h)/2)]:[times(plus(a,b),k/2)],dRight=task==='associative'?[times(a,k*h/4)]:task==='scalarSum'?[times(a,k/2),times(a,h/2)]:[times(a,k/2),task==='vectorSum'?times(b,k/2):b];
 for(const[segs,expected]of [[s.left.filter(x=>x.kind==='path'),dLeft],[s.right.filter(x=>x.kind==='path'),dRight]]){assert.equal(segs.length,expected.length);let p=o;for(let i=0;i<segs.length;i++){eq(segs[i].a,p);eq(segs[i].v,expected[i]);p=plus(p,expected[i]);eq(segs[i].b,p);}}
 if(task==='associative'){eq(s.left[0].a,o);eq(s.left[0].v,times(a,h/2));eq(s.left[1].a,o);}
 if(task==='vectorSum'||task==='missingTerm'){eq(s.left[0].a,o);eq(s.left[0].v,a);eq(s.left[1].a,plus(o,a));eq(s.left[1].v,b);eq(s.left[2].a,o);}
 for(const seg of [...s.given,...s.left,...s.right])for(const p of [seg.a,seg.b]){const x=180+(p[0]-s.fit.cx)*s.fit.unit,y=150-(p[1]-s.fit.cy)*s.fit.unit;assert.ok(x>=40-1e-9&&x<=320+1e-9&&y>=40-1e-9&&y<=260+1e-9);}
 const answer={lx:qL[0]+'/4',ly:qL[1]+'/4',rx:qR[0]+'/4',ry:qR[1]+'/4',equal:s.equal?'yes':'no',law:s.law?'yes':'no',reason:{associative:'dilation',scalarSum:'scalarSum',vectorSum:'vectorSum',missingTerm:'missingTerm'}[task]},before=JSON.stringify(s);assert.equal(M.grade(s,answer).ok,true);assert.equal(JSON.stringify(s),before);counts[task]++;
}
for(const origin of ['zero','shift']){
 for(const a of vectors)for(const k of ticks)for(const h of ticks)for(const t of ['associative','scalarSum'])verify(t,a,[0,0],k,h,origin);
 for(const a of vectors)for(const b of vectors)for(const k of ticks)for(const t of ['vectorSum','missingTerm'])verify(t,a,b,k,0,origin);
}
const base={...M.presets.fraction,origin:'zero'},s=M.snapshot(base),correct={lx:'-3/2',ly:'-.75',rx:'−1.5',ry:'-3/4',equal:'yes',law:'yes',reason:'dilation'};
assert.equal(M.grade(s,correct).ok,true);
for(const[k,value]of Object.entries({lx:'0',ly:'0',rx:'0',ry:'0',equal:'no',law:'no',reason:'examples'})){const r=M.grade(s,{...correct,[k]:value});assert.equal(r.ok,false);assert.equal(r.field,k);}
for(const reason of Object.keys(M.reasons).filter(k=>k!=='dilation'))assert.equal(M.grade(s,{...correct,reason}).ok,false);
for(const v of ['',null,undefined,[],{},'NaN','Infinity','1e0','1/0','1/10000','100.0001','1.23456','--1','99999','1/-2','0x10'])assert.equal(M.parse(v),null,String(v));
for(const [raw,n]of [['2/4',.5],['.5000',.5],['－3/4',-.75],['+0',0],['-0.0000',0],['100',100]])assert.equal(M.equals(M.parse(raw),n),true);
for(const k of ['ax','ay','bx','by','lambda','mu'])for(const v of ['',null,[],{},'NaN','Infinity','4','-4','1/2','1e0']){const r=M.snapshot({...base,[k]:v});assert.equal(r.ok,false);assert.equal(r.field,k);}
for(const k of ['ax','ay','bx','by'])assert.equal(M.snapshot({...base,[k]:'.5'}).ok,false);
for(const k of ['lambda','mu'])assert.equal(M.snapshot({...base,[k]:'.25'}).ok,false);
for(const task of ['__proto__','constructor','toString',''])assert.equal(M.snapshot({...base,task}).ok,false);
assert.equal(M.snapshot({...base,origin:'else'}).ok,false);assert.equal(M.grade(null,correct).ok,false);
assert.equal(M.snapshot({...base,ax:-3,ay:3,lambda:-3,mu:3}).L[1],-27);
console.log('Scalar properties product: independent integer-quarter expectations for',counts,'; actual paths, shared bounds, exact free rational answers, invalid windows, wrong reasons and immutability passed.');
