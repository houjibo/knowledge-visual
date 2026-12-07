(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSamplingDesign=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const gcd=(a,b)=>b?gcd(b,a%b):a;
function fraction(n,d=1n){n=BigInt(n);d=BigInt(d);if(d<0n){n=-n;d=-d;}const g=gcd(n<0n?-n:n,d);return{n:n/g,d:d/g};}
const add=(a,b)=>fraction(a.n*b.d+b.n*a.d,a.d*b.d),mul=(a,b)=>fraction(a.n*b.n,a.d*b.d);
const text=x=>x.d===1n?String(x.n):x.n+'/'+x.d;
function parse(raw){
 if(typeof raw!=='string'&&typeof raw!=='number')return null;
 const s=String(raw).trim();if(s.length>32)return null;let x;
 if(/^\+?\d{1,9}\/\d{1,7}$/.test(s)){const[a,b]=s.replace(/^\+/,'').split('/');if(BigInt(b)===0n||BigInt(b)>1000000n)return null;x=fraction(a,b);}
 else if(/^\+?(?:\d{1,7}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s)){const[a,b='']=s.replace(/^\+/,'').split('.');x=fraction((a||'0')+b,10n**BigInt(b.length));}
 return x&&x.n<=1000000n*x.d?x:null;
}
const equals=(a,b)=>!!a&&!!b&&a.n*b.d===b.n*a.d;
function ids(raw){if(typeof raw!=='string'||raw.trim().length>80||!/^\d{1,2}(?:\s+\d{1,2})*$/.test(raw.trim()))return null;return raw.trim().split(/\s+/).map(Number);}
const range=n=>Array.from({length:n},(_,i)=>i+1);
const books=(values,layers)=>values.map((pages,i)=>({id:i+1,pages,layer:layers?layers[i]:''}));
const scenes=freeze({
 srs:{id:'srs',name:'完整名单：任意两本等可能',N:6,n:2,books:books([40,70,110,140,190,230]),prompt:'虚构读物有完整编号1—6，预算只测2本的页数。构造使任意两本组合等可能的不放回方案；均匀抽签或均匀随机编号均可，不能只保证每本入样机会相同。'},
 stratified:{id:'stratified',name:'三层覆盖：整数配额与层权重',N:10,n:4,books:books([10,20,30,80,100,120,170,190,210,230],['A','A','A','B','B','B','C','C','C','C']),prompt:'虚构读物按题设类型分A/B/C层，容量3/3/4，预算测4本且每层至少1。本题限定最大余数法作比例整数近似：先取各理想份额的整数部分，再将余量按小数部分从大到小分配，同余数按A/B/C层序。主动定各层名单、配额和层内随机步骤；抽签和随机编号均可。'},
 periodic:{id:'periodic',name:'周期名单：先建原序规则，再解除锁定',N:10,n:2,books:books([100,100,100,100,600,100,100,100,100,600]),prompt:'虚构10本读物按1—10给定顺序，每5本重复同一页数模式。预算测2本。先构造原序系统抽样的随机起点范围与间隔，再选不由机制强制锁在同相位的方案：简单随机（抽签或编号）或均匀打乱全名单后系统抽取均可。后者某次仍可能取到同相位，不能保证每次更接近总体。'}
});
function snapshot(id){return own(scenes,id)?{ok:true,...scenes[id]}:{ok:false,field:'task',message:'请选择本页的有效问题。'};}
const methods={lottery:'均匀抽签，不放回',numbers:'均匀随机编号，排除重复/无效候选',shuffleSystematic:'均匀打乱全部名单，再随机起点系统抽取',fixed:'固定取名单前几本',paired:'固定配对后选一对，个体等机会就当SRS',systematic:'仅按原序随机起点系统抽取'};
const steps={lottery:'每次在本次剩余合格编号中均匀抽一张，取出后不放回',numbers:'每次均匀产生0至N+3整数，排除当前总体/层外与重复编号，顺序接受直到配额或本批耗尽',shuffleSystematic:'先均匀打乱全部10本，再从1—5均匀选起点，按间隔5取2本',convenient:'按方便程度挑选，缺几个就补最小编号',fixedStart:'固定起点1，每隔5取一本'};
function fields(s,phase,execution){
 if(!s||!s.ok)return[];const choice=(id,label,choices,...valid)=>({id,label,choices,valid});const num=(id,label,want)=>({id,label,want});const list=(id,label,want,ordered=false)=>({id,label,ids:want,ordered});let a=[];
 if(phase==='plan'){
  a=[choice('object','本题抽样单位',{book:'每一本题设读物',page:'每一页纸',person:'每名读者'},'book'),choice('variable','本题要测的变量',{pages:'每本读物的页数',code:'编号大小',preference:'读者偏好类别'},'pages'),choice('unit','观测值单位',{pages:'页',books:'本',percent:'百分比'},'pages'),num('N','完整总体的读物数N',s.N),list('frame','完整抽样框编号（只用空格逐项分隔）',range(s.N),s.id==='periodic'),num('n','本题预算/样本量n',s.n)];
  if(s.id==='stratified'){
   a.push(choice('partition','按什么已知信息分层？',{type:'题设已知A/B/C类型',observed:'先看到所有测量值后随意分组',random:'随意分三组即可'},'type'));
   for(const[k,frame,q]of [['A',[1,2,3],1],['B',[4,5,6],1],['C',[7,8,9,10],2]])a.push(list('frame'+k,k+'层完整编号（空格分隔）',frame),num('quota'+k,k+'层整数配额',q));
  }
  if(s.id==='periodic')a.push(list('starts','原序系统允许的全部随机起点（空格分隔）',[1,2,3,4,5]),num('interval','原序系统抽样间隔k',5),choice('baselineSteps','原序基准方案的步骤',{randomStart:'在1—5等机会选起点，再隔5取一本',fixedStart:'总从1开始，不用随机',any:'随意两本都称系统抽样'},'randomStart'));
  const valid=s.id==='periodic'?['lottery','numbers','shuffleSystematic']:['lottery','numbers'];
  a.push(choice('method',s.id==='periodic'?'解除固定同相位机制的实际方案':'本题实际采用的随机协议',methods,...valid),choice('steps','与实际方案配套的步骤',steps,...valid));
 }else if(phase==='use'){
  const stats=execution&&execution.phase==='complete'?summary(s,execution.selected):null;
  a.push(num('mean','本次实际样本的合并均值（页）',stats?.mean));
  if(s.id==='srs')a.push(num('toyChance','另一个4本配对反例中，每本入样概率',fraction(1,2)),num('toyPossible','该4本反例中实际可出现的二元样本种数',2),num('toyAll','4本中任意选2本的全部无序样本种数',6),choice('toySrs','个体等机会足以证明该配对方案是SRS吗？',{no:'不足，固定配对只允许部分同大小样本',yes:'足够，每本概率一样就必为SRS'},'no'));
  if(s.id==='stratified'){
   for(const k of ['A','B','C'])a.push(num('mean'+k,k+'层本次样本均值（页）',stats?.layerMeans[k]),num('weight'+k,k+'层在总体中的权重',fraction(k==='C'?4:3,10)));
   a.push(num('estimate','用总体层权重合成的本次均值估计（页）',stats?.weighted),choice('quotaExact','1/1/2配额是完全同比例吗？',{approx:'是本题取整规则的整数近似，入样率分别1/3、1/3、1/2',exact:'各层入样率完全相同'},'approx'),choice('rawUnbiased','本页此设计下直接合并样本均值的期望等于总体均值吗？',{no:'不等；完整枚举期望130页，层权重合成期望116页',yes:'相等，只要样本共4本就可直接等权推广'},'no'));
  }
  if(s.id==='periodic')a.push(num('individualChance','原序随机起点系统方案中，每本入样概率',fraction(1,5)),num('systemPossible','原序基准方案可出现的无序二元样本种数',5),num('srsPossible','简单随机方案可出现的无序二元样本种数',45),choice('expectation','此固定总体下两设计的样本均值期望',{equal:'均为200页；本例不能说原序随机起点必有偏',biased:'原序系统的期望必偏离总体均值'},'equal'),choice('precision','全样本分布中样本均值的设计方差比较',{systemHigher:'本例原序系统较大；它是设计精度比较，不是单次样本描述方差',srsHigher:'本例SRS较大',always:'所以所有问题中SRS都更好'},'systemHigher'),choice('guarantee','解除机制锁定后，每次样本都保证更接近总体吗？',{no:'不保证，某次仍可能相同相位或偏离较远',yes:'保证，方法名正确就每次准确'},'no'));
  a.push(choice('evidence','本次样本的证据边界',{fiction:'固定虚构总体的本地抽样模拟，非真实调查或开放方案认证',real:'已完成真实调查并证明总体规律'},'fiction'));
 }
 return a;
}
function wantedFraction(x){return x&&typeof x==='object'&&typeof x.n==='bigint'?x:x===undefined?null:fraction(x);}
function checkFields(s,a,phase,execution){
 if(!s||!s.ok||!a||typeof a!=='object')return{ok:false,phase,field:'object',message:'请先应用有效问题并主动构造方案。'};
 for(const f of fields(s,phase,execution)){
  let ok;if(f.choices)ok=f.valid.includes(a[f.id]);else if(f.ids){const v=ids(a[f.id]);ok=!!v&&v.length===f.ids.length&&new Set(v).size===v.length&&v.every((x,i)=>f.ordered?x===f.ids[i]:f.ids.includes(x));}else ok=equals(parse(a[f.id]),wantedFraction(f.want));
  if(!ok)return{ok:false,phase,field:f.id,message:'请核“'+f.label+'”：须符合本题对象、完整名单、预算、配额或协议。保留原输入，不用正确结果掩盖错误过程；其他问题的合理方案不因此一概错误。'};
 }
 return{ok:true,phase};
}
function gradePlan(s,a){
 const r=checkFields(s,a,'plan');if(!r.ok)return r;
 if(a.method!==a.steps)return{ok:false,phase:'plan',field:'steps',message:'抽签、随机编号与打乱后系统都须匹配实际步骤，不能只换方法名。'};
 const plan={scene:s.id,frame:ids(a.frame),N:s.N,n:Number(parse(a.n).n/parse(a.n).d),method:a.method,quotas:s.id==='stratified'?['A','B','C'].map(k=>Number(parse(a['quota'+k]).n/parse(a['quota'+k]).d)):[s.n],frames:s.id==='stratified'?['A','B','C'].map(k=>ids(a['frame'+k])):[ids(a.frame)]};
 return{ok:true,phase:'plan',plan:freeze(plan),signature:JSON.stringify(plan),message:'本题有限方案已核；尚未抽取，不代表开放调查方案质量已认证。'};
}
function begin(s,a){const r=gradePlan(s,a);if(!r.ok)return r;return freeze({ok:true,scene:s.id,signature:r.signature,plan:r.plan,phase:'running',stage:r.plan.method==='shuffleSystematic'?'shuffle':'draw',shuffleIndex:s.N-1,permutation:r.plan.frame.slice(),start:null,selected:[],trace:[],batch:1,batchUsed:0,totalCandidates:0,message:'本地虚构抽样尚未完成。'});}
function activeLayer(e){let count=0;for(let i=0;i<e.plan.quotas.length;i++){count+=e.plan.quotas[i];if(e.selected.length<count)return i;}return e.plan.quotas.length-1;}
function advance(e,u){
 if(!e||!e.ok||e.phase!=='running')return e;
 const x={...e,selected:e.selected.slice(),trace:e.trace.slice(),permutation:e.permutation.slice()},method=e.plan.method;
 if(e.stage!=='take'&&(typeof u!=='number'||!Number.isFinite(u)||u<0||u>=1))return freeze({...x,phase:'error',message:'随机源须在[0,1)，本轮停止；不能补号冒充完成。'});
 if(e.stage==='shuffle'){
  const i=e.shuffleIndex,j=Math.floor(u*(i+1));[x.permutation[i],x.permutation[j]]=[x.permutation[j],x.permutation[i]];x.shuffleIndex=i-1;x.trace.push({kind:'swap',i:i+1,j:j+1,order:x.permutation.slice()});if(i===1)x.stage='start';
 }else if(e.stage==='start'){x.start=1+Math.floor(u*5);x.stage='take';x.trace.push({kind:'start',start:x.start});}
 else if(e.stage==='take'){const position=e.start-1+5*e.selected.length,id=e.permutation[position];x.selected.push(id);x.trace.push({kind:'accepted',id,position:position+1,layer:''});}
 else{
  const layer=activeLayer(e),frame=e.plan.frames[layer],remaining=frame.filter(id=>!e.selected.includes(id));let id,outcome;
  if(method==='lottery'){id=remaining[Math.floor(u*remaining.length)];outcome='accepted';}
  else{id=Math.floor(u*(e.plan.N+4));x.batchUsed++;x.totalCandidates++;outcome=!frame.includes(id)?'outside':e.selected.includes(id)?'duplicate':'accepted';}
  if(outcome==='accepted')x.selected.push(id);x.trace.push({kind:outcome,id,layer:e.scene==='stratified'?['A','B','C'][layer]:'',candidateRange:method==='numbers'?[0,e.plan.N+3]:null});
 }
 if(x.selected.length===e.plan.n){x.phase='complete';x.message='本轮有限虚构样本已取满，可主动计算并解释。';}
 else if(method==='numbers'&&x.totalCandidates>=200){x.phase='limit';x.message='本轮已用200个候选仍未取满；保持未完成，可重置后重新模拟，不自动补号。';}
 else if(method==='numbers'&&x.batchUsed>=20){x.phase='exhausted';x.message='本批20个候选已耗尽，尚未取满；保留已接受编号，可显式继续一批。';}
 return freeze(x);
}
function pause(e){return e&&e.phase==='running'?freeze({...e,phase:'paused',message:'本轮已暂停，旧回调不能再加入编号；可显式继续。'}):e;}
function resume(e){if(!e||!['paused','exhausted'].includes(e.phase))return e;return freeze({...e,phase:'running',batch:e.batch+(e.phase==='exhausted'?1:0),batchUsed:e.phase==='exhausted'?0:e.batchUsed,message:'继续同一已核方案与本轮样本。'});}
function summary(s,selected){
 const values=selected.map(id=>s.books.find(b=>b.id===id)?.pages);if(!selected.length||values.some(v=>v===undefined))return null;
 const mean=fraction(values.reduce((a,b)=>a+b,0),values.length),layerMeans={};let weighted=null;
 if(s.id==='stratified'){
  weighted=fraction(0);for(const k of ['A','B','C']){const v=selected.map(id=>s.books.find(b=>b.id===id)).filter(b=>b.layer===k).map(b=>b.pages);if(!v.length)return null;layerMeans[k]=fraction(v.reduce((a,b)=>a+b,0),v.length);weighted=add(weighted,mul(layerMeans[k],fraction(k==='C'?4:3,10)));}
 }
 return{mean,layerMeans,weighted};
}
function combinations(xs,k){const out=[];function visit(start,chosen){if(chosen.length===k){out.push(chosen);return;}for(let i=start;i<=xs.length-(k-chosen.length);i++)visit(i+1,chosen.concat(xs[i]));}visit(0,[]);return out;}
function distribution(s,samples,weighted=false){
 const xs=samples.map(sample=>summary(s,sample)[weighted?'weighted':'mean']),count=xs.length;
 const expectation=xs.reduce(add,fraction(0));const E=mul(expectation,fraction(1,count));
 const variance=mul(xs.reduce((sum,x)=>{const delta=add(x,fraction(-E.n,E.d));return add(sum,mul(delta,delta));},fraction(0)),fraction(1,count));
 const grouped=new Map();for(const x of xs){const key=text(x);if(!grouped.has(key))grouped.set(key,{mean:key,value:Number(x.n)/Number(x.d),count:0});grouped.get(key).count++;}
 return{samples:samples.map((sample,i)=>({ids:sample.slice(),mean:text(xs[i])})),total:count,expectation:text(E),variance:text(variance),points:[...grouped.values()].sort((a,b)=>a.value-b.value).map(p=>({...p,total:count,probability:p.count+'/'+count}))};
}
function mechanisms(s){
 if(!s||!s.ok)return null;
 const populationMean=text(fraction(s.books.reduce((a,b)=>a+b.pages,0),s.N));
 if(s.id==='stratified'){
  const fs=['A','B','C'].map(k=>s.books.filter(b=>b.layer===k).map(b=>b.id));const samples=[];
  for(const a of combinations(fs[0],1))for(const b of combinations(fs[1],1))for(const c of combinations(fs[2],2))samples.push([...a,...b,...c]);
  return freeze({populationMean,raw:distribution(s,samples),weighted:distribution(s,samples,true)});
 }
 const simple=distribution(s,combinations(range(s.N),s.n));
 return freeze(s.id==='periodic'?{populationMean,simple,systematic:distribution(s,range(5).map(r=>[r,r+5]))}:{populationMean,simple,toy:{N:4,n:2,all:combinations(range(4),2),admitted:[[1,2],[3,4]],individualChance:'1/2'}});
}
function validExecution(s,p,e){
 if(!e||!e.ok||e.scene!==s.id||e.signature!==JSON.stringify(p)||e.phase!=='complete'||!Array.isArray(e.selected)||e.selected.length!==p.n||new Set(e.selected).size!==p.n||e.selected.some(id=>!p.frame.includes(id))||!Array.isArray(e.trace))return false;
 const accepted=e.trace.filter(t=>t.kind==='accepted').map(t=>t.id);if(JSON.stringify(accepted)!==JSON.stringify(e.selected))return false;
 if(s.id==='stratified'&&p.frames.some((frame,i)=>e.selected.filter(id=>frame.includes(id)).length!==p.quotas[i]))return false;
 if(p.method==='shuffleSystematic'){
  if(!Array.isArray(e.permutation)||e.permutation.length!==10||new Set(e.permutation).size!==10||e.permutation.some(id=>!p.frame.includes(id))||!Number.isInteger(e.start)||e.start<1||e.start>5)return false;
  if(e.selected[0]!==e.permutation[e.start-1]||e.selected[1]!==e.permutation[e.start+4])return false;
 }
 return true;
}
function gradeUse(s,a,e,answer){
 const plan=gradePlan(s,a);if(!plan.ok)return plan;
 if(!validExecution(s,plan.plan,e))return{ok:false,phase:'use',field:'mean',message:'须先按当前已核方案完成本轮实际样本；暂停、候选耗尽、错配或旧方案样本不能确认。'};
 const r=checkFields(s,answer,'use',e);return r.ok?{...r,message:'本次有限样本计算与机制解释已核，不据此认证真实调查、开放方案或学习迁移，不写主题完成。'}:r;
}
function reference(s,e){
 if(!s||!s.ok)return'';
 const row=f=>f.label+'：'+(f.choices?f.valid.map(k=>f.choices[k]).join(' / 或 '):f.ids?f.ids.join(' '):text(wantedFraction(f.want)));
 const plan=fields(s,'plan').map(row).join('\n');
 const use=e?.phase==='complete'?'\n本轮计算与解释参考（不填答）\n'+fields(s,'use',e).map(row).join('\n'):'\n样本尚未完成，不给缺失数据编造均值。';
 return'方案参考（不填答，步骤须与协议匹配）\n'+plan+use+'\n\n随机编号每批最多20个候选，本轮最多200个；耗尽如实保留未完成。抽签每步从剩余合格编号均匀取1个。打乱后系统先作完整Fisher–Yates洗牌，再从1—5均匀选起点，按位置取两本；不是把原序名单换标签。所有数字来自题设虚构总体，不是真实采集。';
}
return Object.freeze({scenes,snapshot,fields,gradePlan,begin,advance,pause,resume,summary,mechanisms,gradeUse,reference,parse,equals,format:text});
});
