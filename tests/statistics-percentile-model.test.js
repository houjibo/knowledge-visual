const assert=require('node:assert/strict');
const M=require('../math/high/assets/statistics-percentile-model.js');
const values=[20,20,30,30,40,50,60,90];
// Independent oracle: integer arithmetic on separately specified raw observations.
const gcd=(a,b)=>b?gcd(b,a%b):a;
function rational(a,b=1){const g=gcd(Math.abs(a),b);return[a/g,b/g];}
const txt=([a,b])=>b===1?String(a):a+'/'+b;
function oracle(ids,[pn,pd]){
 const sorted=ids.slice().sort((a,b)=>values[a-1]-values[b-1]),n=ids.length;
 const rank=rational(n*pn,100*pd),integer=rank[0]%rank[1]===0,k=Math.floor(rank[0]/rank[1]);
 const indices=integer?[k,k+1]:[k+1],q=rational(indices.reduce((sum,i)=>sum+values[sorted[i-1]-1],0),indices.length);
 return{sorted,position:txt(rank),kind:integer?'integer':'noninteger',indices:indices.join(' '),threshold:txt(q),le:ids.filter(id=>values[id-1]*q[1]<=q[0]).length,ge:ids.filter(id=>values[id-1]*q[1]>=q[0]).length,q};
}
function* permutations(ids){if(!ids.length)yield[];else for(let i=0;i<ids.length;i++)for(const rest of permutations(ids.filter((_,j)=>j!==i)))yield[ids[i],...rest];}
function choose(ids,n){return[...function* walk(start,prefix){if(prefix.length===n){yield prefix;return;}for(let i=start;i<=ids.length-(n-prefix.length);i++)yield*walk(i+1,prefix.concat(ids[i]));}(0,[])];}
const scene=(caseKey='integer',p)=>M.snapshot({caseKey,...(p===undefined?{}:{p})});
function runTarget(s,target,runId=1){
 let e=M.begin(s,runId),raw=[1,2,3,4,5,6,7,8];
 for(let i=7;i>=1;i--){const j=raw.indexOf(target[i]);assert.ok(j<=i);e=M.advance(e,(j+.25)/(i+1));[raw[i],raw[j]]=[raw[j],raw[i]];}
 assert.deepEqual(e.permutation,target);return e;
}
function goodAnswers(s,e,p){
 const ids=e.selected,ref=oracle(ids,p),population=oracle([1,2,3,4,5,6,7,8],p);
 const sign=ref.q[0]*population.q[1]-population.q[0]*ref.q[1];
 return{sort:ref.sorted.join(' '),position:{position:ref.position,kind:ref.kind,indices:ref.indices},threshold:{threshold:ref.threshold,le:String(ref.le),ge:String(ref.ge)},interpretation:{populationThreshold:population.threshold,populationLe:String(values.filter(v=>v*ref.q[1]<=ref.q[0]).length),populationGe:String(values.filter(v=>v*ref.q[1]>=ref.q[0]).length),totalSamples:String(ids.length===4?70:8),target:'population',direction:sign<0?'lower':sign>0?'higher':'equal',variation:'canDiffer',proportion:'noExact',unbiased:'notGeneral',evidence:'fiction'},ref};
}
function assertComplete(s,e,p){
 const a=goodAnswers(s,e,p);assert.ok(M.gradeSort(s,e,a.sort).ok);assert.ok(M.gradePosition(s,e,a.sort,a.position).ok);assert.ok(M.gradeThreshold(s,e,a.sort,a.position,a.threshold).ok);assert.ok(M.gradeInterpretation(s,e,a.sort,a.position,a.threshold,a.interpretation).ok);return a;
}
for(const[raw,want]of [['.5','1/2'],['25.000001','25000001/1000000'],['1/3','1/3'],['00025/00001','25'],['+30.00','30'],['0','0'],['1000000','1000000']])assert.equal(M.format(M.parse(raw)),want);
for(const raw of ['',null,{},[],true,'NaN','Infinity','1e2','25%','-1','1/0','1/100000001','1.000000001','1000001','1 / 3','0x10'])assert.equal(M.parse(raw),null,JSON.stringify(raw));
for(const raw of [null,[],{caseKey:'__proto__'},{caseKey:'bad'},{p:''},{p:'0'},{p:'100'},{p:'101'},{p:'-1'},{p:'1/0'},{p:'1/1000001'},{p:'25.0000001'}])assert.equal(M.snapshot(raw).ok,false);
const originalConfig={caseKey:'duplicates',p:'30.0000'},configCopy=JSON.stringify(originalConfig),dup=M.snapshot(originalConfig);assert.equal(JSON.stringify(originalConfig),configCopy);assert.equal(Object.isFrozen(originalConfig),false);assert.equal(dup.pInput,'30.0000');assert.ok(Object.isFrozen(dup.p));
let fixedCases=0,numericCases=0,rejections=0;
const pCases=[['25',[25,1]],['30',[30,1]],['50',[50,1]],['75',[75,1]],['90',[90,1]],['24.9999',[249999,10000]],['25.0001',[250001,10000]],['74.9999',[749999,10000]],['75.0001',[750001,10000]],['1/3',[1,3]],['99.9999',[999999,10000]],['0.000001',[1,1000000]]];
for(const key of ['integer','noninteger','duplicates','upper','single'])for(const[p,exact]of pCases){
 const s=scene(key,p),e=M.fixedSample(s),before=JSON.stringify(e),a=assertComplete(s,e,exact),x=M.expected(s,e);
 assert.equal(M.format(x.position),a.ref.position);assert.equal(M.format(x.threshold),a.ref.threshold);assert.equal(x.le,a.ref.le);assert.equal(x.ge,a.ref.ge);assert.deepEqual(x.indices,a.ref.indices.split(' ').map(Number));
 assert.equal(JSON.stringify(e),before);assert.ok(Object.isFrozen(e));fixedCases++;
 for(const field of ['position','kind','indices']){const raw={...a.position,[field]:field==='kind'?'wrong':''};assert.equal(M.gradePosition(s,e,a.sort,raw).ok,false);rejections++;}
 for(const field of ['threshold','le','ge']){assert.equal(M.gradeThreshold(s,e,a.sort,a.position,{...a.threshold,[field]:''}).ok,false);rejections++;}
 for(const field of Object.keys(a.interpretation)){assert.equal(M.gradeInterpretation(s,e,a.sort,a.position,a.threshold,{...a.interpretation,[field]:''}).ok,false);rejections++;}
 for(const badSort of ['',a.sort+' 8','9','1 1 1 1']){assert.equal(M.gradeSort(s,e,badSort).ok,false);rejections++;}
 assert.equal(M.gradePosition(s,e,a.sort,null).ok,false);assert.equal(M.gradeThreshold(s,e,a.sort,a.position,null).ok,false);assert.equal(M.gradeInterpretation(s,e,a.sort,a.position,a.threshold,null).ok,false);
}
const de=M.fixedSample(dup),da=assertComplete(dup,de,[30,1]);
assert.ok(M.gradeSort(dup,de,'2 1 4 3').ok);assert.ok(M.gradeSort(dup,de,'1 2 3 4').ok);assert.equal(M.gradeSort(dup,de,'4 3 2 1').ok,false);
assert.equal(da.threshold.threshold,'20');assert.equal(da.threshold.le,'2');assert.equal(da.threshold.ge,'4');
assert.equal(M.gradeThreshold(dup,de,da.sort,{...da.position,indices:'1'},da.threshold).field,'indices');
const integer=scene(),ie=M.fixedSample(integer),ia=assertComplete(integer,ie,[50,1]);
assert.equal(ia.threshold.threshold,'35');const alternative=M.gradeThreshold(integer,ie,ia.sort,ia.position,{...ia.threshold,threshold:'32'});assert.equal(alternative.ok,false);assert.equal(alternative.countValid,true);assert.match(alternative.message,/不符合本页/);
assert.equal(M.gradeThreshold(integer,ie,ia.sort,ia.position,{...ia.threshold,threshold:'1'}).countValid,false);
assert.equal(M.gradeThreshold(integer,ie,ia.sort,{...ia.position,kind:'noninteger',indices:'2'}, {...ia.threshold,threshold:'30'}).field,'kind');
for(const[p,exact]of pCases){const s=scene('upper',p),e=M.fixedSample(s);assertComplete(s,e,exact);}
assert.equal(M.expected(scene('upper','75'),M.fixedSample(scene('upper','75'))).threshold.n,50n);
assert.equal(M.expected(scene('upper','75.000001'),M.fixedSample(scene('upper','75.000001'))).threshold.n,60n);
const random4=scene('random4','75'),random1=scene('random1','75'),counts4=new Map(),counts1=new Map();let fullPaths=0;
for(const target of permutations([1,2,3,4,5,6,7,8])){
 const e=runTarget(random4,target,fullPaths+1),one=runTarget(random1,target,fullPaths+1);assert.ok(M.validExecution(e));assert.ok(M.validExecution(one));
 assert.deepEqual(e.selected,target.slice(0,4));assert.deepEqual(one.selected,target.slice(0,1));assert.equal(e.trace.length,7);
 const key=e.selected.slice().sort((a,b)=>a-b).join(',');counts4.set(key,(counts4.get(key)||0)+1);counts1.set(one.selected[0],(counts1.get(one.selected[0])||0)+1);
 if(fullPaths%576===0)assertComplete(random4,e,[75,1]);
 fullPaths++;
}
assert.equal(fullPaths,40320);assert.equal(counts4.size,70);assert.ok([...counts4.values()].every(n=>n===576));assert.equal(counts1.size,8);assert.ok([...counts1.values()].every(n=>n===5040));
// Every n=4 subset, every integer p and exact near-boundary p have independent expected answers.
const sets=choose([1,2,3,4,5,6,7,8],4);
for(const ids of sets){const target=ids.concat([1,2,3,4,5,6,7,8].filter(id=>!ids.includes(id))),e=runTarget(random4,target);
 for(const[p,exact]of [...Array.from({length:99},(_,i)=>[String(i+1),[i+1,1]]),...pCases]){const s=scene('random4',p);assertComplete(s,e,exact);numericCases++;}
}
const rows=[['25','25','373/14',[15,32,23]],['30','30','31',[15,38,17]],['50','35','265/7',[20,17,33]],['75','55','817/14',[25,10,35]],['90','90','72',[35,35,0]]];
for(const[p,pop,mean,frequencies]of rows){
 const s=scene('random4',p),d=M.distribution(s);assert.equal(d.total,70);assert.equal(d.populationThreshold,pop);assert.equal(d.designMean,mean);assert.deepEqual(Object.values(d.relationCounts),frequencies);
 const all=sets.map(ids=>({ids,threshold:oracle(ids,[Number(p),1]).threshold}));assert.deepEqual(d.samples.map(x=>({ids:x.ids,threshold:x.threshold})),all);
 for(const point of d.points){assert.equal(point.count,all.filter(x=>x.threshold===point.threshold).length);const parts=point.threshold.split('/').map(Number);assert.equal(point.value,parts[0]/(parts[1]||1));assert.equal(point.total,70);}
 assert.equal(d.points.reduce((n,x)=>n+x.count,0),70);
 const single=M.distribution(scene('random1',p));assert.equal(single.designMean,'85/2');assert.deepEqual(single.points.map(x=>[x.threshold,x.count]),[['20',2],['30',2],['40',1],['50',1],['60',1],['90',1]]);
}
let e=M.begin(random4,91);assert.equal(M.sample(random4,e),null);assert.equal(M.expected(random4,e),null);assert.match(M.reference(random4,e),/尚未/);
for(let i=0;i<3;i++)e=M.advance(e,.3);const before=JSON.stringify(e),paused=M.pause(e);assert.equal(paused.phase,'paused');assert.equal(M.advance(paused,.4).ok,false);assert.equal(M.sample(random4,paused),null);
const resumed=M.resume(paused);assert.equal(resumed.phase,'running');assert.equal(resumed.trace.length,3);assert.equal(JSON.stringify(e),before);
let completed=resumed;while(completed.phase==='running')completed=M.advance(completed,.2);assert.ok(M.sample(random4,completed));assert.equal(M.advance(completed,.2).ok,false);
const changedP=scene('random4','30');assert.ok(M.sample(changedP,completed));assert.equal(M.expected(random4,completed).signature===M.expected(changedP,completed).signature,false);assertComplete(changedP,completed,[30,1]);
assert.equal(M.sample(random1,completed),null);assert.equal(M.sample(scene('integer'),completed),null);assert.equal(M.sample(scene('noninteger'),ie),null);
const runA=runTarget(random4,[1,2,3,4,5,6,7,8],101),runB=runTarget(random4,[1,2,3,4,5,6,7,8],102);assert.deepEqual(runA.selected,runB.selected);assert.notEqual(M.expected(random4,runA).signature,M.expected(random4,runB).signature);
for(const u of [-.1,1,NaN,Infinity,'0',null])assert.equal(M.advance(M.begin(random4),u).ok,false);
for(const bad of [null,{}, {...completed,phase:'running'},{...completed,i:7},{...completed,selected:[1,1,2,3]},{...completed,permutation:[1,2,3,4,5,6,7,8]}, {...completed,runId:0}, {...completed,trace:completed.trace.slice(1)}, {...completed,trace:completed.trace.map((t,i)=>i===0?{...t,j:8}:t)}, {...completed,trace:completed.trace.map((t,i)=>i===0?{...t,order:[1]}:t)}]){
 const copy=bad&&JSON.parse(JSON.stringify(bad)),raw=JSON.stringify(bad);assert.equal(M.validExecution(bad),false);assert.equal(M.sample(random4,bad),null);assert.equal(M.advance(bad,.5).ok,false);assert.equal(JSON.stringify(bad),raw);if(copy){M.pause(copy);assert.equal(Object.isFrozen(copy),false);}
 rejections++;
}
for(const bad of [{...de,selected:[1,2,3,4]}, {...de,selected:[4,1,3,3]}, {...de,n:1}])assert.equal(M.sample(dup,bad),null);
const caller=JSON.parse(JSON.stringify(M.begin(random4))),snapshot=JSON.stringify(caller);M.advance(caller,.4);M.pause(caller);assert.equal(JSON.stringify(caller),snapshot);assert.equal(Object.isFrozen(caller),false);assert.equal(Object.isFrozen(caller.permutation),false);assert.equal(Object.isFrozen(caller.trace),false);
assert.match(M.reference(integer,ie),/35页/);assert.match(M.reference(integer,ie),/不填答/);assert.equal(M.distribution(scene('bad')),null);assert.equal(M.fixedSample(random4),null);assert.equal(M.begin(integer).ok,false);
console.log('Percentile product: '+fixedCases+' fixed/edge configurations; '+numericCases+' independent subset-percentile calculations; '+fullPaths+' actual complete shuffle paths for each n4/n1,70 subsets×576/8 individuals×5040. Five exact design distributions, numeric-coincidence/wrong-rank and alternative-count-valid thresholds, '+rejections+' individual rejections, replayed/forged/stale/paused states and caller immutability passed. Not RNG-quality, real-survey or general unbiasedness proof.');
