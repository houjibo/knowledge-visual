(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorScalar=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Bounded integer vectors and half-integer scalars produce exact binary quarters.
// Learner fractions are compared by BigInt cross multiplication, never epsilon.
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(k,a)=>a.map(x=>Object.is(k*x,-0)?0:k*x),same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function gcd(a,b){a=a<0n?-a:a;while(b){[a,b]=[b,a%b];}return a;}
function rational(n,d=1n){if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return{n:n/g,d:d/g};}
function parse(raw){
 if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim().replace(/[−－]/g,'-');if(s.length>24||!s)return null;let r;
 if(/^[+-]?\d{1,4}\/\d{1,4}$/.test(s)){const[n,d]=s.split('/').map(BigInt);if(d===0n)return null;r=rational(n,d);}
 else if(/^[+-]?(?:\d{1,4}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s)){const negative=s[0]==='-',a=s.replace(/^[+-]/,'').split('.'),d=10n**BigInt((a[1]||'').length);r=rational(BigInt((a[0]||'0')+(a[1]||''))*(negative?-1n:1n),d);}
 else return null;return (r.n<0n?-r.n:r.n)<=100n*r.d?r:null;
}
function equals(r,n){return !!r&&r.n*4n===BigInt(n*4)*r.d;}
function format(n){const r=rational(BigInt(n*4),4n);return r.d===1n?String(r.n):r.n+'/'+r.d;}
const text=v=>'('+v.map(format).join(', ')+')';
const tasks={associative:'λ(μa) = (λμ)a',scalarSum:'(λ+μ)a = λa+μa',vectorSum:'λ(a+b) = λa+λb',missingTerm:'λ(a+b) = λa+b？'};
const reasons={dilation:'两次有符号伸缩的倍率相乘；零倍率给零向量，不造方向。',scalarSum:'同一a的有向倍数相加，系数相加；相反倍数可以抵消。',vectorSum:'公共起点的整条合成路径同倍率伸缩，a和b都必须乘λ。',missingTerm:'左减右=(λ−1)b，一般不为零；仅λ=1或b=0时当前相等。',examples:'这几次结果相同，所以对所有向量和实数都成立。',positive:'实数系数必须都是正数才能运算。',headToTail:'两次伸缩是把μa和λμa首尾相加。',omit:'λ只要乘第一项，第二项b不必乘。',orthogonal:'a、b必须垂直且长度为1。'};
const presets={fraction:{name:'结合：分数与反向',task:'associative',ax:2,ay:1,bx:-1,by:2,lambda:1.5,mu:-.5},doubleNegative:{name:'结合：负负同向',task:'associative',ax:2,ay:-1,bx:0,by:0,lambda:-2,mu:-.5},zeroScale:{name:'结合：外层零系数',task:'associative',ax:1,ay:2,bx:0,by:0,lambda:0,mu:-2},sum:{name:'系数和：正负倍数',task:'scalarSum',ax:2,ay:-1,bx:0,by:0,lambda:1.5,mu:-.5},cancel:{name:'系数和：相反倍数抵消',task:'scalarSum',ax:1,ay:2,bx:0,by:0,lambda:2,mu:-2},vectors:{name:'向量和：负分数伸缩',task:'vectorSum',ax:2,ay:1,bx:-1,by:2,lambda:-.5,mu:1},zeroVector:{name:'向量和：a为零',task:'vectorSum',ax:0,ay:0,bx:2,by:-1,lambda:-2,mu:1},wrong:{name:'漏乘：一般反例',task:'missingTerm',ax:1,ay:2,bx:2,by:-1,lambda:2,mu:1},one:{name:'漏乘：λ=1特殊相等',task:'missingTerm',ax:1,ay:2,bx:2,by:-1,lambda:1,mu:1},zeroB:{name:'漏乘：b=0特殊相等',task:'missingTerm',ax:1,ay:2,bx:0,by:0,lambda:-2,mu:1},zeroWrong:{name:'漏乘：λ=0仍不能漏b',task:'missingTerm',ax:1,ay:2,bx:2,by:-1,lambda:0,mu:1},opposite:{name:'漏乘：a与b相反',task:'missingTerm',ax:1,ay:2,bx:-1,by:-2,lambda:2,mu:1},bothZero:{name:'两个零向量',task:'vectorSum',ax:0,ay:0,bx:0,by:0,lambda:-3,mu:3}};
function numeric(raw){if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim().replace(/[−－]/g,'-');return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s))?Number(s):null;}
function snapshot(raw){
 if(!raw||typeof raw!=='object'||!own(tasks,raw.task))return{ok:false,field:'task',message:'请选择有效比较任务。'};if(!['zero','shift'].includes(raw.origin))return{ok:false,field:'origin',message:'请选择公共起点。'};
 const q={};for(const k of ['ax','ay','bx','by','lambda','mu']){const n=numeric(raw[k]),scalar=k==='lambda'||k==='mu';if(n===null||n< -3||n>3||!Number.isInteger(n*(scalar?2:1)))return{ok:false,field:k,message:scalar?'系数须为−3至3、步长1/2的实数；空白不是零。':'向量分量须为−3至3的整数；空白不是零。'};q[k]=n;}
 const a=[q.ax,q.ay],b=[q.bx,q.by],o=raw.origin==='zero'?[0,0]:[1.5,-.5],k=q.lambda,h=q.mu,task=raw.task;
 const segment=(name,start,v,kind,color)=>({name,a:start,b:add(start,v),v,kind,color});
 const given=[segment('a',o,a,'given','a'),...(task==='vectorSum'||task==='missingTerm'?[segment('b',o,b,'given','b')]:[])];
 let left,right,L,R,reason;
 if(task==='associative'){L=mul(k,mul(h,a));R=mul(k*h,a);left=[segment('μa',o,mul(h,a),'intermediate','middle'),segment('λ(μa)',o,L,'path','a')];right=[segment('(λμ)a',o,R,'path','a')];reason='dilation';}
 else if(task==='scalarSum'){L=mul(k+h,a);R=add(mul(k,a),mul(h,a));left=[segment('(λ+μ)a',o,L,'path','a')];right=[segment('λa',o,mul(k,a),'path','a'),segment('μa',add(o,mul(k,a)),mul(h,a),'path','b')];reason='scalarSum';}
 else{L=mul(k,add(a,b));R=add(mul(k,a),task==='vectorSum'?mul(k,b):b);left=[segment('a',o,a,'intermediate','middle'),segment('b',add(o,a),b,'intermediate','middle'),segment('λ(a+b)',o,L,'path','a')];right=[segment('λa',o,mul(k,a),'path','a'),segment(task==='vectorSum'?'λb':'b（未乘λ）',add(o,mul(k,a)),task==='vectorSum'?mul(k,b):b,'path','b')];reason=task;}
 const points=[[0,0],o,...[...given,...left,...right].flatMap(s=>[s.a,s.b])],minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const fit={cx:(minX+maxX)/2,cy:(minY+maxY)/2,unit:Math.min(280/Math.max(5,maxX-minX),220/Math.max(5,maxY-minY))};
 return{ok:true,...q,task,a,b,o,left,right,given,L,R,equal:same(L,R),law:task!=='missingTerm',reason,fit};
}
function grade(s,answer){
 if(!s||!s.ok||!answer||typeof answer!=='object')return{ok:false,field:'lx',message:'请先应用有效几何，再作答。'};
 for(const[k,n]of [['lx',s.L[0]],['ly',s.L[1]],['rx',s.R[0]],['ry',s.R[1]]]){const r=parse(answer[k]);if(!r)return{ok:false,field:k,message:'请主动填有效精确结果（绝对值≤100，整数/至多4位小数/分数）；空白不是零。'};if(!equals(r,n))return{ok:false,field:k,message:'结果分量不符；请计算位移，不要填写终点位置或把中间向量相加。'};}
 if(answer.equal!==(s.equal?'yes':'no'))return{ok:false,field:'equal',message:'请核当前两侧结果；漏乘项在λ=1或b=0时也可能恰好相等。'};
 if(answer.law!==(s.law?'yes':'no'))return{ok:false,field:'law',message:s.law?'这条数乘性质对任意平面向量及实数系数成立，零和负数也适用。':'当前特殊相等不代表一般规律；漏乘b的λ一般不成立。'};
 if(answer.reason!==s.reason)return{ok:false,field:'reason',message:'一般依据不符：数次实例不是证明，伸缩不是把中间与最终向量相加；也不要求正系数或正交单位基。'};
 return{ok:true,message:'本次结果、当前相等/一般规律和所选依据均已核对。本任务不记录主题完成；结构化判断不代表自主一般证明。'};
}
return Object.freeze({tasks,reasons,presets,snapshot,grade,parse,equals,format,text,add,mul,same});
});
