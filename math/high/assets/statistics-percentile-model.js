(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.KVPercentileEstimation=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};
const gcd=(a,b)=>b?gcd(b,a%b):a;
function fraction(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw new RangeError('分母不能为0。');if(d<0n){n=-n;d=-d;}const g=gcd(n<0n?-n:n,d);return{n:n/g,d:d/g};}
const add=(a,b)=>fraction(a.n*b.d+b.n*a.d,a.d*b.d),divide=(a,n)=>fraction(a.n,a.d*BigInt(n));
const format=x=>x.d===1n?String(x.n):x.n+'/'+x.d;
const equal=(a,b)=>!!a&&!!b&&a.n*b.d===b.n*a.d;
const compare=(a,b)=>a.n*b.d<b.n*a.d?-1:a.n*b.d>b.n*a.d?1:0;
const numeric=x=>Number(x.n)/Number(x.d);
function parse(raw,percent=false){
 if(typeof raw!=='string'&&typeof raw!=='number')return null;
 const s=String(raw).trim();if(s.length>40)return null;let q;
 if(/^\+?\d{1,12}\/\d{1,9}$/.test(s)){
  const[a,b]=s.replace(/^\+/,'').split('/');if(BigInt(b)===0n||BigInt(b)>(percent?1000000n:100000000n))return null;q=fraction(a,b);
 }else if(/^\+?(?:\d{1,7}(?:\.\d{1,8})?|\.\d{1,8})$/.test(s)){
  const[a,b='']=s.replace(/^\+/,'').split('.');if(percent&&b.length>6)return null;q=fraction((a||'0')+b,10n**BigInt(b.length));
 }
 return q&&q.n<=1000000n*q.d?q:null;
}
const population=freeze([20,20,30,30,40,50,60,90].map((pages,i)=>({id:i+1,pages})));
const cases=freeze({
 integer:{name:'整数位置，相邻值不同',n:4,p:'50',ids:[5,1,7,3]},
 noninteger:{name:'非整数位置，不是中位数',n:4,p:'30',ids:[5,1,7,3]},
 duplicates:{name:'重复值，正确数不能掩盖错位置',n:4,p:'30',ids:[4,1,3,2]},
 upper:{name:'第75百分位与近整数边界',n:4,p:'75',ids:[5,1,7,3]},
 single:{name:'单观测边界',n:1,p:'30',ids:[8]},
 random4:{name:'同一总体随机取4本',n:4,p:'75',random:true},
 random1:{name:'同一总体随机取1本',n:1,p:'50',random:true}
});
function snapshot(raw={}){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return{ok:false,field:'case',message:'请选择有效问题。'};
 const key=raw.caseKey===undefined?'integer':raw.caseKey;
 if(!own(cases,key))return{ok:false,field:'case',message:'请选择有效问题。'};
 const pInput=raw.p===undefined?cases[key].p:String(raw.p).trim(),p=parse(pInput,true);
 if(!p||p.n<=0n||p.n>=100n*p.d)return{ok:false,field:'p',message:'本页只开放0<p<100；接受至多6位小数或分母不超过100万的非负分数，空白无效。'};
 const n=cases[key].n,samplingSignature='percentile-sampling:'+JSON.stringify({caseKey:key,n});
 return freeze({ok:true,caseKey:key,n,pInput,p,random:!!cases[key].random,samplingSignature,signature:samplingSignature+'|p='+format(p)});
}
function current(s){if(!s||!s.ok)return null;const fresh=snapshot({caseKey:s.caseKey,p:s.pInput});return fresh.ok&&fresh.signature===s.signature?fresh:null;}
const failure=(field,message,extra={})=>freeze({ok:false,field,message,...extra});
const idList=raw=>typeof raw==='string'&&raw.length<=80&&/^\d{1,2}(?:\s+\d{1,2})*$/.test(raw.trim())?raw.trim().split(/\s+/).map(Number):null;
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
function copyExecution(e){return{ok:true,kind:'shuffle',caseKey:e.caseKey,n:e.n,runId:e.runId,samplingSignature:e.samplingSignature,phase:e.phase,i:e.i,permutation:e.permutation.slice(),selected:e.selected.slice(),trace:e.trace.map(t=>({i:t.i,j:t.j,order:t.order.slice()}))};}
function validExecution(e){
 if(!e||e.ok!==true||e.kind!=='shuffle'||!own(cases,e.caseKey)||!cases[e.caseKey].random||e.n!==cases[e.caseKey].n||!Number.isSafeInteger(e.runId)||e.runId<1||!Array.isArray(e.trace)||e.trace.length>7||!Array.isArray(e.selected)||!Array.isArray(e.permutation))return false;
 const s=snapshot({caseKey:e.caseKey});if(e.samplingSignature!==s.samplingSignature)return false;
 const order=population.map(b=>b.id);
 for(let k=0;k<e.trace.length;k++){
  const t=e.trace[k],i=7-k;if(!t||t.i!==i||!Number.isInteger(t.j)||t.j<0||t.j>i)return false;
  [order[i],order[t.j]]=[order[t.j],order[i]];if(!same(t.order,order))return false;
 }
 if(e.i!==7-e.trace.length||!same(e.permutation,order))return false;
 if(e.trace.length===7)return e.phase==='complete'&&same(e.selected,order.slice(0,e.n));
 return['running','paused'].includes(e.phase)&&e.selected.length===0;
}
function begin(s,runId=1){
 s=current(s);if(!s||!s.random||!Number.isSafeInteger(runId)||runId<1)return failure('sample','仅随机问题可启动一轮有效洗牌。');
 return freeze({ok:true,kind:'shuffle',caseKey:s.caseKey,n:s.n,runId,samplingSignature:s.samplingSignature,phase:'running',i:7,permutation:population.map(b=>b.id),selected:[],trace:[]});
}
function advance(e,u){
 if(!validExecution(e)||e.phase!=='running')return failure('sample','当前洗牌未运行或轨迹失效，不接受新编号。',{phase:'error'});
 const next=copyExecution(e);
 if(typeof u!=='number'||!Number.isFinite(u)||u<0||u>=1)return failure('sample','随机源须在[0,1)；本轮停止，不补号冒充样本。',{phase:'error'});
 const i=e.i,j=Math.floor(u*(i+1));[next.permutation[i],next.permutation[j]]=[next.permutation[j],next.permutation[i]];
 next.trace.push({i,j,order:next.permutation.slice()});next.i--;
 if(next.i===0){next.phase='complete';next.selected=next.permutation.slice(0,next.n);}
 return freeze(next);
}
function pause(e){if(!validExecution(e))return failure('sample','无效轨迹不能暂停。');const next=copyExecution(e);if(next.phase==='running')next.phase='paused';return freeze(next);}
function resume(e){if(!validExecution(e)||e.phase!=='paused')return failure('sample','只有当前暂停的有效轨迹可继续。');return freeze({...copyExecution(e),phase:'running'});}
function fixedSample(s){
 s=current(s);if(!s||s.random)return null;
 return freeze({ok:true,kind:'fixed',caseKey:s.caseKey,n:s.n,samplingSignature:s.samplingSignature,selected:cases[s.caseKey].ids.slice()});
}
function sample(s,e){
 s=current(s);if(!s||!e||e.ok!==true||e.caseKey!==s.caseKey||e.n!==s.n||e.samplingSignature!==s.samplingSignature)return null;
 if(s.random){if(!validExecution(e)||e.phase!=='complete')return null;}
 else if(e.kind!=='fixed'||!same(e.selected,cases[s.caseKey].ids))return null;
 const selected=e.selected.slice(),rows=selected.map(id=>({...population[id-1]}));
 const provenance=s.random?JSON.stringify({runId:e.runId,trace:e.trace}):'fixed:'+s.caseKey;
 return freeze({ids:selected,rows,n:s.n,signature:s.samplingSignature+'|'+provenance,source:s.random?'本轮完整均匀洗牌后取前'+s.n+'本':'固定原创案例，未声称随机抽得'});
}
function quantile(values,p){
 const ordered=values.slice().sort((a,b)=>a-b),position=fraction(BigInt(values.length)*p.n,100n*p.d),integral=position.n%position.d===0n;
 const k=Number(position.n/position.d),indices=integral?[k,k+1]:[k+1];
 const threshold=divide(indices.reduce((sum,index)=>add(sum,fraction(ordered[index-1])),fraction(0)),indices.length);
 const le=values.filter(v=>compare(fraction(v),threshold)<=0).length,ge=values.filter(v=>compare(fraction(v),threshold)>=0).length;
 return{ordered,position,kind:integral?'integer':'noninteger',indices,threshold,le,ge,n:values.length};
}
function expected(s,e){s=current(s);const actual=sample(s,e);if(!actual)return null;return freeze({...quantile(actual.rows.map(b=>b.pages),s.p),signature:s.signature+'|sample='+actual.signature});}
function gradeSort(s,e,raw){
 const actual=sample(s,e);if(!actual)return failure('sort','先应用有效问题并取得本次完整样本。');
 const ids=idList(raw);
 if(!ids||ids.length!==actual.n||new Set(ids).size!==ids.length||ids.some(id=>!actual.ids.includes(id)))return failure('sort','用空格列出当前样本的全部不同编号，不按页数去重或加入总体中未抽中的编号。');
 if(ids.some((id,i)=>i>0&&population[ids[i-1]-1].pages>population[id-1].pages))return failure('sort','按观测页数从小到大排列编号；相同页数的编号次序均接受。');
 return freeze({ok:true,ids:ids.slice(),message:'当前样本排序已核，相同值仍保留不同编号。'});
}
function gradePosition(s,e,sorted,answer={}){
 if(!answer||typeof answer!=='object')answer={};
 const pre=gradeSort(s,e,sorted);if(!pre.ok)return pre;
 const want=expected(s,e);if(!want)return failure('position','当前问题与样本不匹配。');
 if(!equal(parse(answer.position),want.position))return failure('position','先精确计算np/100；允许分数，不以浮点近似判断整数。');
 if(answer.kind!==want.kind)return failure('kind','区分整数与非整数位置，正确最终数不能替代正确取项规则。');
 if(!same(idList(answer.indices),want.indices))return failure('indices','这里填排序后的项号：非整数位置取上整项，整数位置取第k与第k+1项。重复值相同也不能换错项号。');
 return freeze({ok:true,message:'精确位置、整数性和取项规则已分别核对。'});
}
function counts(values,q){return{le:values.filter(v=>compare(fraction(v),q)<=0).length,ge:values.filter(v=>compare(fraction(v),q)>=0).length};}
function countProperty(values,p,q){const c=counts(values,q);return BigInt(c.le)*100n*p.d>=p.n*BigInt(values.length)&&BigInt(c.ge)*100n*p.d>=(100n*p.d-p.n)*BigInt(values.length);}
function gradeThreshold(s,e,sorted,position,answer={}){
 if(!answer||typeof answer!=='object')answer={};
 const pre=gradePosition(s,e,sorted,position);if(!pre.ok)return pre;
 const want=expected(s,e),q=parse(answer.threshold),actual=sample(s,e),scene=current(s);
 if(!equal(q,want.threshold)){
  const countValid=!!q&&countProperty(actual.rows.map(b=>b.pages),scene.p,q);
  return failure('threshold',countValid?'该数满足本样本的计数性质，但不符合本页明确采用的取值算法；其他有效阈值并非一概数学错误。':'按本页取项算法求阈值，单位为页；不要把百分比当观测值。',{countValid});
 }
 for(const key of ['le','ge'])if(!equal(parse(answer[key]),fraction(want[key])))return failure(key,'按实际编号计数'+(key==='le'?'≤':'≥')+'阈值的本数；重复值逐本计，不强求恰好p%。');
 return freeze({ok:true,message:'本页阈值与样本的实际≤/≥计数已核；这尚不能推出总体同样比例。'});
}
function combinations(xs,n){const out=[];function visit(start,prefix){if(prefix.length===n){out.push(prefix);return;}for(let i=start;i<=xs.length-(n-prefix.length);i++)visit(i+1,prefix.concat(xs[i]));}visit(0,[]);return out;}
function distribution(s){
 s=current(s);if(!s)return null;
 const pop=quantile(population.map(b=>b.pages),s.p),sets=combinations(population.map(b=>b.id),s.n),grouped=new Map();
 let totalThreshold=fraction(0);const relationCounts={lower:0,equal:0,higher:0};
 const samples=sets.map(ids=>{const q=quantile(ids.map(id=>population[id-1].pages),s.p),text=format(q.threshold),relation=['lower','equal','higher'][compare(q.threshold,pop.threshold)+1];relationCounts[relation]++;totalThreshold=add(totalThreshold,q.threshold);if(!grouped.has(text))grouped.set(text,{threshold:text,value:numeric(q.threshold),count:0});grouped.get(text).count++;return{ids:ids.slice(),threshold:text,relation};});
 return freeze({n:s.n,p:format(s.p),total:sets.length,populationThreshold:format(pop.threshold),designMean:format(divide(totalThreshold,sets.length)),relationCounts,samples,points:[...grouped.values()].sort((a,b)=>a.value-b.value).map(x=>({...x,total:sets.length}))});
}
const interpretationChoices=freeze({
 target:{population:'用本次样本阈值估计这8本虚构读物总体的同一百分位页数',exactPercent:'已证明总体恰有p%小于这个页数',unit:'把百分比p直接当作页数'},
 direction:{lower:'本次阈值低于同约定总体阈值',equal:'本次阈值等于同约定总体阈值',higher:'本次阈值高于同约定总体阈值'},
 variation:{canDiffer:'同一总体的其他等大小样本可能给出不同阈值，固定n和p比较',mustEqual:'所有样本必须给出同一阈值',newPopulation:'改变样本就改变了所问总体'},
 proportion:{noExact:'样本≤/≥计数不保证总体恰好p%和(100−p)%，重复值可使比例超过界限',exact:'总体一定恰好p%小于且(100−p)%大于该数'},
 unbiased:{notGeneral:'本例枚举只描述此总体/样本量/算法，不能推出分位估计普遍无偏或每次接近真值',always:'随机抽样就保证所有百分位估计普遍无偏',oneSample:'一次高于真值就证明机制总体有偏'},
 evidence:{fiction:'已知虚构总体与理想等可能样本枚举是教学参照，未完成真实调查',real:'实际调查必能看到全总体并验证所有可能样本'}
});
function interpretation(s,e){
 const want=expected(s,e),actual=sample(s,e),scene=current(s);if(!want||!actual)return null;
 const pop=quantile(population.map(b=>b.pages),scene.p),c=counts(population.map(b=>b.pages),want.threshold);
 return freeze({populationThreshold:pop.threshold,populationLe:c.le,populationGe:c.ge,totalSamples:scene.n===4?70:8,target:'population',direction:['lower','equal','higher'][compare(want.threshold,pop.threshold)+1],variation:'canDiffer',proportion:'noExact',unbiased:'notGeneral',evidence:'fiction'});
}
function gradeInterpretation(s,e,sorted,position,threshold,answer={}){
 if(!answer||typeof answer!=='object')answer={};
 const pre=gradeThreshold(s,e,sorted,position,threshold);if(!pre.ok)return pre;
 const want=interpretation(s,e);
 for(const key of ['populationThreshold','populationLe','populationGe','totalSamples'])if(!equal(parse(answer[key]),key==='populationThreshold'?want[key]:fraction(want[key])))return failure(key,'请按同一取值算法和明确总体参照，分别核总体阈值、本次样本阈值在总体内的实际计数及全部样本种数。');
 for(const key of Object.keys(interpretationChoices))if(answer[key]!==want[key])return failure(key,'请分清样本、总体与估计；比较同一总体/样本量/百分比，有限枚举不保证每次准确或普遍无偏。');
 return freeze({ok:true,message:'本次有限样本计算与总体估计解释已核；不代表真实调查、开放推断或迁移，不写主题完成。'});
}
function reference(s,e){
 s=current(s);const actual=sample(s,e),want=expected(s,e);if(!actual||!want)return'样本尚未有效完成，不编造排序、阈值或解释答案。';
 const sorted=actual.rows.slice().sort((a,b)=>a.pages-b.pages).map(b=>b.id),info=interpretation(s,e),dist=distribution(s);
 return'参考只观察、不填答：一种合法排序编号 '+sorted.join(' ')+'（相同页数可交换编号）。np/100='+format(want.position)+'，'+(want.kind==='integer'?'整数，两项均值':'非整数，取上整项')+'，项号 '+want.indices.join(' ')+'，阈值 '+format(want.threshold)+'页。样本≤/≥计数 '+want.le+'/'+want.ge+'。同约定总体阈值 '+format(info.populationThreshold)+'页；本次样本阈值在总体中的≤/≥计数 '+info.populationLe+'/'+info.populationGe+'。全部'+dist.total+'种等可能样本，阈值设计均值 '+dist.designMean+'页。样本阈值是总体相应阈值的估计，其他样本可能不同；不保证总体恰好比例或一般无偏，虚构已知全总体不等于真实调查。';
}
return Object.freeze({population,cases,snapshot,parse,format,numeric,equal,idList,begin,advance,pause,resume,validExecution,fixedSample,sample,expected,gradeSort,gradePosition,gradeThreshold,distribution,interpretation,interpretationChoices,gradeInterpretation,reference});
});
