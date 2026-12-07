(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorBasis=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// BigInt rationals keep freely entered decimal/fraction witnesses exact. Drawing alone converts to Number.
function rat(n,d=1n){n=BigInt(n);d=BigInt(d);if(d===0n)throw new RangeError('zero denominator');if(d<0n){n=-n;d=-d;}let a=n<0n?-n:n,b=d;while(b){const r=a%b;a=b;b=r;}const g=a||1n;return{n:n/g,d:d/g};}
const add=(a,b)=>rat(a.n*b.d+b.n*a.d,a.d*b.d),neg=a=>rat(-a.n,a.d),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>rat(a.n*b.n,a.d*b.d),eq=(a,b)=>a.n===b.n&&a.d===b.d,zero=a=>a.n===0n;
const format=a=>a.d===1n?String(a.n):a.n+'/'+a.d,number=a=>Number(a.n)/Number(a.d);
const point=(x,y)=>({x:rat(x),y:rat(y)}),vadd=(a,b)=>({x:add(a.x,b.x),y:add(a.y,b.y)}),vsub=(a,b)=>({x:sub(a.x,b.x),y:sub(a.y,b.y)}),scale=(v,k)=>({x:mul(v.x,k),y:mul(v.y,k)}),same=(a,b)=>eq(a.x,b.x)&&eq(a.y,b.y);
const text=v=>'('+format(v.x)+', '+format(v.y)+')';
function coefficient(raw){
 if(typeof raw!=='string'||raw.trim()===''||raw.trim().length>24)return null;const s=raw.trim().replace(/^[−－]/,'-');let r;
 const fraction=/^([+-]?\d{1,4})\/(\d{1,4})$/.exec(s);
 if(fraction){if(BigInt(fraction[2])===0n)return null;r=rat(fraction[1],fraction[2]);}
 else{const decimal=/^([+-]?)(?:(\d{1,4})(?:\.(\d{1,4}))?|\.(\d{1,4}))$/.exec(s);if(!decimal)return null;const digits=decimal[3]||decimal[4]||'',integer=decimal[2]||'0',sign=decimal[1]==='-'?-1n:1n;r=rat(sign*BigInt(integer+digits),10n**BigInt(digits.length));}
 return(r.n<0n?-r.n:r.n)<=100n*r.d?r:null;
}
const origins=Object.freeze({zero:Object.freeze({x:0,y:0}),shift:Object.freeze({x:1.5,y:-.5})});
const presets=Object.freeze({
 oblique:{name:'非正交、非单位基',e1x:2,e1y:1,e2x:1,e2y:2,tx:4,ty:-1},
 fraction:{name:'需要分数系数',e1x:2,e1y:1,e2x:1,e2y:2,tx:1,ty:0},
 zeroTarget:{name:'不共线基与零目标',e1x:2,e1y:1,e2x:1,e2y:2,tx:0,ty:0},
 along:{name:'目标沿一个基方向',e1x:2,e1y:1,e2x:1,e2y:2,tx:2,ty:1},
 parallelIn:{name:'同向共线，目标在线上',e1x:1,e1y:1,e2x:2,e2y:2,tx:3,ty:3},
 parallelOut:{name:'共线，目标不在线上',e1x:1,e1y:1,e2x:2,e2y:2,tx:3,ty:2},
 opposite:{name:'反向共线',e1x:1,e1y:-1,e2x:-2,e2y:2,tx:3,ty:-3},
 collinearZero:{name:'共线基与零目标',e1x:1,e1y:1,e2x:2,e2y:2,tx:0,ty:0},
 oneZeroIn:{name:'一个零基，目标可达',e1x:0,e1y:0,e2x:2,e2y:-1,tx:4,ty:-2},
 oneZeroOut:{name:'一个零基，目标不可达',e1x:0,e1y:0,e2x:2,e2y:-1,tx:1,ty:1},
 bothZeroIn:{name:'两个零基，零目标',e1x:0,e1y:0,e2x:0,e2y:0,tx:0,ty:0},
 bothZeroOut:{name:'两个零基，非零目标',e1x:0,e1y:0,e2x:0,e2y:0,tx:1,ty:-1}
});
function parse(raw){
 if(!raw||!Object.hasOwn(origins,raw.origin))return{ok:false,field:'origin',message:'请选择已有的公共起点。'};
 const config={origin:raw.origin};for(const k of ['e1x','e1y','e2x','e2y','tx','ty']){
  const limit=k[0]==='t'?4:3,v=raw[k];if(!((typeof v==='string'&&v.trim()!=='')||typeof v==='number')||!Number.isInteger(Number(v))||Math.abs(Number(v))>limit)return{ok:false,field:k,message:(k[0]==='t'?'目标':'基向量')+'的分量须为−'+limit+'至'+limit+'的整数；空白不是零。'};
  config[k]=Number(v);
 }return{ok:true,config};
}
function snapshot(raw){
 const p=parse(raw);if(!p.ok)return p;const c=p.config,e1=point(c.e1x,c.e1y),e2=point(c.e2x,c.e2y),t=point(c.tx,c.ty),o=c.origin==='zero'?point(0,0):{x:rat(3,2),y:rat(-1,2)};
 // All geometry entries are bounded integers, so these determinant/rank decisions are exact, without epsilon.
 const det=c.e1x*c.e2y-c.e1y*c.e2x,first=c.e1x!==0||c.e1y!==0,second=c.e2x!==0||c.e2y!==0,rank=det!==0?2:first||second?1:0;
 let classification,solution=null,alternative=null;
 if(rank===2){classification='one';solution=[rat(c.tx*c.e2y-c.ty*c.e2x,det),rat(c.e1x*c.ty-c.e1y*c.tx,det)];}
 else if(rank===0){classification=c.tx===0&&c.ty===0?'many':'none';if(classification==='many'){solution=[rat(0),rat(0)];alternative=[rat(1),rat(-1)];}}
 else{const w=first?e1:e2,inSpan=zero(sub(mul(w.x,t.y),mul(w.y,t.x)));classification=inSpan?'many':'none';if(inSpan){const axis=!zero(w.x)?'x':'y';if(first){const u=rat(t[axis].n*e1[axis].d,t[axis].d*e1[axis].n),r=rat(e2[axis].n*e1[axis].d,e2[axis].d*e1[axis].n);solution=[u,rat(0)];alternative=[sub(u,r),rat(1)];}else{const v=rat(t[axis].n*e2[axis].d,t[axis].d*e2[axis].n);solution=[rat(0),v];alternative=[rat(1),v];}}}
 return{ok:true,config:c,o,e1,e2,t,target:vadd(o,t),det,rank,basis:rank===2,classification,solution,alternative,span:rank===1?(first?e1:e2):null};
}
function pair(raw){if(!Array.isArray(raw)||raw.length!==2)return null;const values=[coefficient(raw[0]),coefficient(raw[1])];return values.every(v=>v!==null)?values:null;}
function evaluate(scene,values){return vadd(scale(scene.e1,values[0]),scale(scene.e2,values[1]));}
function path(o,items){let a=o;return items.map(([name,v])=>{const b=vadd(a,v),s={name,a,b,v,zero:zero(v.x)&&zero(v.y)};a=b;return s;});}
function trial(scene,raw){
 if(!scene||!scene.ok)return{ok:false,message:'请先应用有效几何。'};const values=pair(raw);if(!values)return{ok:false,message:'系数须为整数、至多4位小数或分母1至9999的分数，绝对值不超过100；空白和零分母不可用。'};
 const u=scale(scene.e1,values[0]),v=scale(scene.e2,values[1]),result=vadd(u,v),end=vadd(scene.o,result),residual=vsub(scene.t,result);
 return{ok:true,values,u,v,result,end,residual,match:same(result,scene.t),left:path(scene.o,[['λe1',u],['μe2',v]]),right:path(scene.o,[['μe2',v],['λe1',u]])};
}
function fit(scene,preview){
 const pts=[point(0,0),scene.o,scene.target,vadd(scene.o,scene.e1),vadd(scene.o,scene.e2)];if(preview?.ok)pts.push(...[...preview.left,...preview.right].flatMap(s=>[s.a,s.b]));
 const xs=pts.map(p=>number(p.x)),ys=pts.map(p=>number(p.y)),minX=Math.min(...xs)-1,maxX=Math.max(...xs)+1,minY=Math.min(...ys)-1,maxY=Math.max(...ys)+1;
 return{minX,maxX,minY,maxY,unit:Math.min(280/(maxX-minX),220/(maxY-minY)),cx:(minX+maxX)/2,cy:(minY+maxY)/2};
}
const caseReasons=Object.freeze({independent:'两个给定向量不共线，平移共起点后可按平行四边形分解任意目标；目标为零或沿一方向时允许零段，系数仍唯一。',onLine:'两个给定向量共线但不全为零，目标在张成直线上；一组系数可以沿抵消关系改变，得到不同表示。',offLine:'两个给定向量共线但不全为零，所有线性组合仍在同一直线上，而目标不在这条线上。',zeroReach:'两个给定向量都是零，目标也为零，任意系数组合都得到零，所以表示不唯一。',zeroMiss:'两个给定向量都是零，所有组合都为零，无法得到非零目标。',nonzero:'只要两个向量都非零，就一定是平面的一组基。',zeroDirection:'零向量没有确定方向，所以零目标永远没有表示。',example:'只要当前找到一组系数，就说明这组向量能唯一表示任意目标。'});
const equations=Object.freeze({difference:'(λ1−λ2)e1 = −(μ1−μ2)e2',plus:'(λ1+λ2)e1 = (μ1+μ2)e2',noMinus:'(λ1−λ2)e1 = (μ1−μ2)e2',length:'|λ1e1| = |μ1e2|，所以两种表示相同'});
const proofReasons=Object.freeze({contradiction:'若λ1−λ2非零，除以它会推出e1是e2的倍数，与不共线矛盾。因此λ相等，再由e2非零得到μ相等。',divide:'不区分λ1−λ2是否为零，直接除以它，就能得出结论。',nonzero:'只需e1、e2都非零，就能排除两种不同表示。',orthogonal:'所有基向量都互相垂直，所以系数必须相同。',samples:'检验几组数值后没有发现第二组，说明所有目标都唯一。'});
function grade(scene,answers){
 if(!scene?.ok||!answers||typeof answers!=='object')return{ok:false,field:'classification',message:'先应用有效几何输入。'};
 if(!['one','none','many'].includes(answers.classification))return{ok:false,field:'classification',message:'先判断当前目标的表示是唯一、没有还是无穷多。'};
 if(answers.classification!==scene.classification)return{ok:false,field:'classification',message:'不共线时任意目标有唯一表示；共线时要再看目标是否可达，不能一概说无解。'};
 if(!['yes','no'].includes(answers.basis)||(answers.basis==='yes')!==scene.basis)return{ok:false,field:'basis',message:'请区分当前目标可达与这两个向量能唯一表示任意目标；仅非零并不足够。'};
 const keys=['lambda','mu','lambda2','mu2'];
 if(scene.classification==='none'){
  const used=keys.find(k=>typeof answers[k]==='string'?answers[k].trim()!=='':answers[k]!==undefined&&answers[k]!==null);if(used)return{ok:false,field:used,message:'当前没有表示，这些系数不是解。请清空系数，并用目标不在可达范围的理由说明无解。'};
 }else{
  const needed=scene.classification==='many'?keys:keys.slice(0,2),values={};for(const k of needed){values[k]=coefficient(answers[k]);if(!values[k])return{ok:false,field:k,message:'请主动填写有效系数：整数、至多4位小数或分数，绝对值≤100；空白不是零。'};}
  if(!same(evaluate(scene,[values.lambda,values.mu]),scene.t))return{ok:false,field:'lambda',message:'第1组尚未合成目标。核对λe1与μe2的分量和，图中的残差可帮助观察。'};
  if(scene.classification==='many'){
   if(!same(evaluate(scene,[values.lambda2,values.mu2]),scene.t))return{ok:false,field:'lambda2',message:'第2组也须合成同一目标，不能只改一个数就算见证。'};
   if(eq(values.lambda,values.lambda2)&&eq(values.mu,values.mu2))return{ok:false,field:'lambda2',message:'两组系数数值相同；1/2与2/4也相同，不能作为不唯一的不同见证。'};
  }
 }
 const expected=scene.rank===2?'independent':scene.rank===0?(scene.classification==='many'?'zeroReach':'zeroMiss'):scene.classification==='many'?'onLine':'offLine';
 if(answers.caseReason!==expected)return{ok:false,field:'caseReason',message:'请说明当前目标为何属于这一类：检查两个向量是否共线、是否全零，以及目标是否在可达范围。'};
 if(answers.premise!=='noncollinear')return{ok:false,field:'premise',message:'一般基本定理要求两个向量不共线；不要求正交或单位长度，当前可达不能替代一般前提。'};
 if(answers.equation!=='difference')return{ok:false,field:'equation',message:'从两种表示相等式移项：同一基的系数相减，另一边有负号；不是比模长。'};
 if(answers.proof!=='contradiction')return{ok:false,field:'proof',message:'需在不共线前提下分情况：非零系数差会推出共线矛盾；不能未经证明就除以可能为零的差。'};
 return{ok:true,message:'本次分类、系数见证与一般依据核对通过。当前图用于观察，任意目标的存在/唯一由不共线的构造和推理支持；结构化选择不代表已完成自由证明或真实情境迁移。'};
}
return Object.freeze({rat,add,sub,mul,eq,zero,format,number,point,vadd,vsub,scale,same,text,coefficient,parse,snapshot,trial,fit,evaluate,presets,origins,caseReasons,equations,proofReasons,grade});
});
