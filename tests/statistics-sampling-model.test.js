const assert=require('node:assert/strict'),M=require('../math/high/assets/statistics-sampling-model');
// Independent fixture populations/protocols and exact arithmetic, never product schema answers.
const populations={srs:[40,70,110,140,190,230],stratified:[10,20,30,80,100,120,170,190,210,230],periodic:[100,100,100,100,600,100,100,100,100,600]};
const common={object:'book',variable:'pages',unit:'pages'},base={srs:{...common,N:'6',frame:'1 2 3 4 5 6',n:'2'},stratified:{...common,N:'10',frame:'1 2 3 4 5 6 7 8 9 10',n:'4',partition:'type',frameA:'1 2 3',frameB:'4 5 6',frameC:'7 8 9 10',quotaA:'1',quotaB:'1',quotaC:'2'},periodic:{...common,N:'10',frame:'1 2 3 4 5 6 7 8 9 10',n:'2',starts:'1 2 3 4 5',interval:'5',baselineSteps:'randomStart'}};
const protocols={srs:['lottery','numbers'],stratified:['lottery','numbers'],periodic:['lottery','numbers','shuffleSystematic']};
const gcd=(a,b)=>b?gcd(b,a%b):a,F=(n,d=1n)=>{n=BigInt(n);d=BigInt(d);const g=gcd(n<0n?-n:n,d);return[n/g,d/g];};
const plus=(a,b)=>F(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),times=(a,b)=>F(a[0]*b[0],a[1]*b[1]),str=a=>a[1]===1n?String(a[0]):a[0]+'/'+a[1];
function expected(id,selected){
 const values=selected.map(i=>populations[id][i-1]),mean=F(values.reduce((a,b)=>a+b,0),selected.length),a={mean:str(mean),evidence:'fiction'};
 if(id==='srs')Object.assign(a,{toyChance:'1/2',toyPossible:'2',toyAll:'6',toySrs:'no'});
 if(id==='periodic')Object.assign(a,{individualChance:'1/5',systemPossible:'5',srsPossible:'45',expectation:'equal',precision:'systemHigher',guarantee:'no'});
 if(id==='stratified'){
  let estimate=F(0);for(const[k,lo,hi,w]of [['A',1,3,3],['B',4,6,3],['C',7,10,4]]){const xs=selected.filter(i=>i>=lo&&i<=hi).map(i=>populations[id][i-1]),mean=F(xs.reduce((a,b)=>a+b,0),xs.length);a['mean'+k]=str(mean);a['weight'+k]=w+'/10';estimate=plus(estimate,times(mean,F(w,10)));}
  Object.assign(a,{estimate:str(estimate),quotaExact:'approx',rawUnbiased:'no'});
 }
 return a;
}
function plan(id,method){return{...base[id],method,steps:method};}
function finish(id,p,draws){const s=M.snapshot(id);let e=M.begin(s,p),i=0;assert.equal(e.ok,true);while(e.phase==='running'&&i<30){const before=JSON.stringify(e);const u=typeof draws==='function'?draws(e,i):draws[i];const next=M.advance(e,u);assert.equal(JSON.stringify(e),before);e=next;i++;}return e;}
let valid=0,rejected=0,executed=0;
for(const id of Object.keys(base))for(const method of protocols[id]){
 const s=M.snapshot(id),p=plan(id,method);assert.equal(M.gradePlan(s,p).ok,true);valid++;
 const digits=id==='stratified'?[1,4,7,8]:[1,2];
 const e=finish(id,p,(state,i)=>method==='numbers'?(digits[i]+.5)/(s.N+4):0);assert.equal(e.phase,'complete',id+'/'+method);assert.equal(M.gradeUse(s,p,e,expected(id,e.selected)).ok,true);executed++;
 const before=JSON.stringify(p),scene=JSON.stringify(s),state=JSON.stringify(e),answer=expected(id,e.selected);
 for(const phase of ['plan','use'])for(const f of M.fields(s,phase,e)){
  const original=phase==='plan'?p:answer,grade=a=>phase==='plan'?M.gradePlan(s,a):M.gradeUse(s,p,e,a);
  const bads=f.choices?['',...Object.keys(f.choices).filter(k=>k!==original[f.id])]:f.ids?['','1 1','0 2','1,2','1 2 3 4 5 6 7 8 9 10 11']:['','0','-1','NaN','Infinity','1e0','1/0','1000001','0.00001',String(Number(original[f.id])+1)];
  for(const bad of new Set(bads)){const a={...original,[f.id]:bad};const r=grade(a);assert.equal(r.ok,false,id+'/'+method+'/'+phase+'/'+f.id+'/'+bad);assert.equal(r.field,phase==='plan'&&f.id==='method'&&protocols[id].includes(bad)?'steps':f.id);rejected++;}
 }
 for(const key of Object.keys(p)){const changed={...p,[key]:''};assert.equal(M.gradeUse(s,changed,e,answer).ok,false);rejected++;}
 assert.equal(JSON.stringify(p),before);assert.equal(JSON.stringify(s),scene);assert.equal(JSON.stringify(e),state);assert.match(M.reference(s,e),/不填答/);
 // Changing to another valid protocol cannot reuse the old complete sample.
 const another=protocols[id].find(x=>x!==method),stale=M.gradeUse(s,plan(id,another),e,answer);assert.equal(stale.ok,false);assert.equal(stale.phase,'use');
 assert.equal(M.gradeUse(s,p,{...e,selected:e.selected.map(()=>e.selected[0])},answer).ok,false);
}
// Frame permutations are legitimate for unordered protocols; the periodic baseline needs its given order.
assert.equal(M.gradePlan(M.snapshot('srs'),{...plan('srs','lottery'),frame:'6 5 4 3 2 1'}).ok,true);
assert.equal(M.gradePlan(M.snapshot('stratified'),{...plan('stratified','numbers'),frameA:'3 1 2',frameB:'6 4 5'}).ok,true);
assert.equal(M.gradePlan(M.snapshot('periodic'),{...plan('periodic','lottery'),frame:'2 1 3 4 5 6 7 8 9 10'}).field,'frame');
for(const[id,patch,want]of [['srs',{frame:'6 5 4 3 2 1'},[6,5]],['stratified',{frameA:'3 2 1',frameB:'6 5 4',frameC:'10 9 8 7'},[3,6,10,9]]]){const p={...plan(id,'lottery'),...patch},state=finish(id,p,()=>0);assert.deepEqual(state.selected,want);assert.equal(M.gradeUse(M.snapshot(id),p,state,expected(id,want)).ok,true);executed++;}
const strataScene=M.snapshot('stratified'),strataPlan=plan('stratified','lottery'),strataExecution=finish('stratified',strataPlan,()=>0);assert.equal(M.gradeUse(strataScene,{...strataPlan,quotaB:'2',quotaC:'1'},strataExecution,expected('stratified',strataExecution.selected)).field,'quotaB');

function countLottery(id,choices){const counts=new Map(),s=M.snapshot(id),p=plan(id,'lottery');for(const draws of choices){const e=finish(id,p,draws);assert.equal(e.phase,'complete');assert.equal(new Set(e.selected).size,s.n);assert.equal(M.gradeUse(s,p,e,expected(id,e.selected)).ok,true);const key=e.selected.slice().sort((a,b)=>a-b).join(',');counts.set(key,(counts.get(key)||0)+1);executed++;}return counts;}
let draws=[];for(let a=0;a<6;a++)for(let b=0;b<5;b++)draws.push([(a+.5)/6,(b+.5)/5]);let counts=countLottery('srs',draws);assert.equal(counts.size,15);assert.deepEqual([...new Set(counts.values())],[2]);
draws=[];for(let a=0;a<10;a++)for(let b=0;b<9;b++)draws.push([(a+.5)/10,(b+.5)/9]);counts=countLottery('periodic',draws);assert.equal(counts.size,45);assert.deepEqual([...new Set(counts.values())],[2]);
draws=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<4;c++)for(let d=0;d<3;d++)draws.push([(a+.5)/3,(b+.5)/3,(c+.5)/4,(d+.5)/3]);counts=countLottery('stratified',draws);assert.equal(counts.size,54);assert.deepEqual([...new Set(counts.values())],[2]);
// All 10^B digit paths, with independent complement counts. No candidate is fabricated on exhaustion.
for(const[B,total,each]of [[2,30,2],[3,570,38],[4,7530,502]]){
 const outcomes=new Map();let complete=0;
 for(let code=0;code<10**B;code++){const digits=String(code).padStart(B,'0').split('').map(Number);let e=M.begin(M.snapshot('srs'),plan('srs','numbers'));for(const digit of digits)e=M.advance(e,(digit+.5)/10);if(e.phase==='complete'){complete++;const key=e.selected.slice().sort((a,b)=>a-b).join(',');outcomes.set(key,(outcomes.get(key)||0)+1);}else assert.ok(e.selected.length<2);}
 assert.equal(complete,total);assert.equal(10**B-complete,4**B+6*(5**B-4**B));assert.equal(outcomes.size,15);assert.deepEqual([...new Set(outcomes.values())],[each]);
}
for(const u of [0,.95,.15]){
 let e=M.begin(M.snapshot('srs'),plan('srs','numbers'));
 for(let batch=1;batch<=10;batch++){for(let i=0;i<20;i++)e=M.advance(e,u);assert.equal(e.totalCandidates,20*batch);assert.equal(e.selected.length,u===.15?1:0);assert.equal(e.phase,batch===10?'limit':'exhausted');if(batch<10)e=M.resume(e);}
 assert.equal(M.resume(e),e);assert.equal(e.trace.length,200);assert.equal(M.gradeUse(M.snapshot('srs'),plan('srs','numbers'),e,{...expected('srs',[1,2])}).ok,false);
}
// A pause does not reset the current batch's candidate count; resumed old state stays immutable.
let e=M.begin(M.snapshot('srs'),plan('srs','numbers'));e=M.advance(e,.15);e=M.advance(e,.15);const paused=M.pause(e),copy=JSON.stringify(paused);assert.equal(M.advance(paused,.25),paused);e=M.resume(paused);assert.equal(e.batchUsed,2);e=M.advance(e,.25);assert.equal(e.phase,'complete');assert.deepEqual(e.selected,[1,2]);assert.equal(JSON.stringify(paused),copy);
for(const bad of [NaN,Infinity,-.1,1,'0',null]){const original=M.begin(M.snapshot('srs'),plan('srs','lottery'));const next=M.advance(original,bad);assert.equal(next.phase,'error');assert.deepEqual(next.selected,[]);assert.equal(original.phase,'running');}
// Independent Fisher–Yates simulation for bounded digit streams, then all five actual start positions.
for(let seed=0;seed<120;seed++)for(let start=1;start<=5;start++){
 let q=seed+1;const uniforms=[];for(let i=9;i>=1;i--){q=(q*48271)%2147483647;uniforms.push((q%10000+.5)/10000);}uniforms.push((start-.5)/5);
 const permutation=[1,2,3,4,5,6,7,8,9,10];for(let i=9;i>=1;i--){const j=Math.floor(uniforms[9-i]*(i+1));const old=permutation[i];permutation[i]=permutation[j];permutation[j]=old;}
 const state=finish('periodic',plan('periodic','shuffleSystematic'),(_,i)=>uniforms[i]??0);assert.equal(state.phase,'complete');assert.deepEqual(state.permutation,permutation);assert.equal(state.start,start);assert.deepEqual(state.selected,[permutation[start-1],permutation[start+4]]);assert.equal(state.trace.filter(t=>t.kind==='swap').length,9);assert.equal(M.gradeUse(M.snapshot('periodic'),plan('periodic','shuffleSystematic'),state,expected('periodic',state.selected)).ok,true);executed++;
}
// Fixed independent distribution expectations; counts derived from book identities, not displayed statistics.
const per=M.mechanisms(M.snapshot('periodic'));assert.deepEqual(per.systematic.samples.map(x=>x.ids),[[1,6],[2,7],[3,8],[4,9],[5,10]]);assert.equal(per.populationMean,'200');assert.equal(per.systematic.expectation,'200');assert.equal(per.simple.expectation,'200');assert.equal(per.systematic.variance,'40000');assert.equal(per.simple.variance,'160000/9');assert.deepEqual(per.systematic.points.map(x=>[x.value,x.count,x.total]),[[100,4,5],[600,1,5]]);assert.deepEqual(per.simple.points.map(x=>[x.value,x.count,x.total]),[[100,28,45],[350,16,45],[600,1,45]]);
const st=M.mechanisms(M.snapshot('stratified'));assert.equal(st.populationMean,'116');assert.equal(st.raw.total,54);assert.equal(st.raw.expectation,'130');assert.equal(st.weighted.expectation,'116');let raw=F(0),weighted=F(0);for(let a=1;a<=3;a++)for(let b=4;b<=6;b++)for(let c=7;c<=9;c++)for(let d=c+1;d<=10;d++){const answer=expected('stratified',[a,b,c,d]);const parse=s=>{const[a,b='1']=s.split('/');return F(a,b);};raw=plus(raw,parse(answer.mean));weighted=plus(weighted,parse(answer.estimate));}assert.equal(str(times(raw,F(1,54))),'130');assert.equal(str(times(weighted,F(1,54))),'116');
const toy=M.mechanisms(M.snapshot('srs')).toy;assert.equal(toy.all.length,6);assert.deepEqual(toy.admitted,[[1,2],[3,4]]);for(let i=1;i<=4;i++)assert.equal(toy.admitted.filter(p=>p.includes(i)).length,1);
for(const bad of ['',null,undefined,[],{},'-1','1/0','1e3','1,000','1000001','0.00001'])assert.equal(M.parse(bad),null);
for(const[value,want]of [['+3.0000','3'],['1/2','1/2'],['0.2','1/5'],['160000/9','160000/9'],['0','0']])assert.equal(M.format(M.parse(value)),want);
for(const id of ['',null,'constructor','__proto__'])assert.equal(M.snapshot(id).ok,false);assert.equal(M.gradePlan(null,{}).ok,false);assert.equal(M.begin(M.snapshot('srs'),{}).ok,false);assert.equal(M.advance(null,0),null);assert.ok(Object.isFrozen(M.scenes.stratified.books[0]));
console.log(`Sampling product: ${valid} independently specified accepted protocols; ${rejected} field/semantic/stale-plan rejections; ${executed} completed executions, all SRS/stratum lottery paths and 600 actual full shuffles/starts. Exhaustive digit batches 100/1000/10000 paths, honest bounded incomplete/paused states, exact 54/45/5 sample spaces, weights/expectation/variance and immutable inputs passed. Not live surveys or general RNG/learning proof.`);
