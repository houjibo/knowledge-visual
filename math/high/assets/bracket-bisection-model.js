(function(root,factory){const m=factory();if(typeof module==='object'&&module.exports)module.exports=m;if(root)root.KVBracketBisectionModel=m;})(typeof window!=='undefined'?window:null,function(){
 const families=Object.freeze({
  sqrt2:{label:'x²−2',f:x=>x*x-2},cubic:{label:'x³−x−2',f:x=>x*x*x-x-2},cosine:{label:'cos x−x（x 用 rad）',f:x=>Math.cos(x)-x},
  reciprocal:{label:'1/x',f:x=>1/x},square:{label:'x²',f:x=>x*x},three:{label:'x³−x',f:x=>x*x*x-x}
 });
 const nodes=Object.freeze([
  {id:'domain',label:'核对区间与连续性，不满足则重选'},
  {id:'endpoint',label:'端点函数值为零？是则返回端点'},
  {id:'bracket',label:'端点异号？否则本流程不启动'},
  {id:'midpoint',label:'计算 c=(a+b)/2 与 f(c)'},
  {id:'zero',label:'f(c)=0？是则返回 c'},
  {id:'precision',label:'半区间长度≤ε？是则返回 c'},
  {id:'halve',label:'按符号保留一半，再回到计算中点'}
 ]);
 const format=n=>Number(n.toPrecision(12)).toString();
 function finite(raw,label){if(raw===null||raw===undefined||String(raw).trim()==='')throw new RangeError(`请填写${label}。`);const n=Number(raw);if(!Number.isFinite(n))throw new RangeError(`${label}须为有限实数。`);return n;}
 function endpoint(raw,label){const n=finite(raw,label);if(!/^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(String(raw).trim()))throw new RangeError('端点请用最多两位小数的普通十进制填写。');if(n < -10||n>10)throw new RangeError('本实验端点窗口为 −10 到 10，不是函数的全局定义域。');return n;}
 function analyse(id,rawA,rawB,rawEpsilon){
  try{
   if(!Object.hasOwn(families,id))throw new RangeError('请选择函数。');
   const a=endpoint(rawA,'左端点 a'),b=endpoint(rawB,'右端点 b'),epsilon=finite(rawEpsilon,'误差 ε');
   if(a>=b)throw new RangeError('左端点须小于右端点。');
   if(epsilon<1e-6||epsilon>.5)throw new RangeError('本实验 ε 为 0.000001—0.5，是位置误差界，不是函数值残差。');
   const base={id,a,b,epsilon};
   if(id==='reciprocal'&&a<=0&&b>=0)return {...base,kind:'discontinuous',feedback:'1/x 在含 0 的闭区间不连续，0 处无定义；即使端点异号也不能使用这个零点保证。'};
   const fa=families[id].f(a),fb=families[id].f(b);
   if(!Number.isFinite(fa)||!Number.isFinite(fb))throw new RangeError('端点函数值超出数值范围。');
   if(fa===0||fb===0)return {...base,fa,fb,kind:'endpoint',root:fa===0?a:b,feedback:'端点函数值为零，端点已经给出一个根，无须启动异号二分；不代表其他位置没有根。'};
   if(Math.sign(fa)!==Math.sign(fb))return {...base,fa,fb,kind:'opposite',feedback:'函数在该闭区间连续且端点异号，内部至少有一个根，不保证唯一。可以按指定流程保留含根区间。'};
   return {...base,fa,fb,kind:'same',feedback:'连续但两端同号，这项异号保证不能使用，本实验不启动异号二分；不能据此推出无根，例如 x² 在 [−1,1] 中仍有根 0。'};
  }catch(error){return {kind:'invalid',feedback:error.message};}
 }
 function checkInterval(config,answer){if(config.kind==='invalid')return {status:'invalid',feedback:config.feedback};if(!answer)return {status:'incomplete',feedback:'请先判断区间与零点条件。'};return {status:answer===config.kind?'correct':'wrong',feedback:config.feedback};}
 function checkFlow(order,bound,side){
  if(!Array.isArray(order)||order.length!==nodes.length||new Set(order).size!==nodes.length||order.some(id=>!nodes.some(n=>n.id===id)))return {status:'invalid',feedback:'流程节点须各使用一次。'};
  if(!bound||!side)return {status:'incomplete',feedback:'请选择中点位置误差界和异号时保留的半区间。'};
  if(order.some((id,i)=>id!==nodes[i].id))return {status:'wrong',feedback:'尚未与本实验指定流程一致：先核条件与端点，再核异号；循环中先算中点、检查零值，再检查精度，最后保留半区间并回到中点。'};
  if(bound!=='half')return {status:'wrong',feedback:'含根区间为 [a,b] 时，中点到其中任意根的距离不超过 (b−a)/2；|f(c)| 小不能独立保证位置误差小。'};
  if(side!=='left')return {status:'wrong',feedback:'f(a) 与 f(c) 异号时保留 [a,c]，否则在已知 f(c)≠0、原端点异号的条件下保留 [c,b]。'};
  return {status:'correct',feedback:'与指定流程一致。循环保留一个含根区间，返回中点时以半区间长度给出位置误差保证；其他流程草稿仍需独立审查。'};
 }
 function begin(config){if(config.kind!=='opposite')throw new RangeError('须先取得连续且端点异号的区间。');return {...config,n:0,done:false};}
 function inspect(state){
  if(!state||state.done)throw new RangeError('当前没有待执行的二分步骤。');
  const c=state.a+(state.b-state.a)/2,fc=families[state.id].f(c),error=(state.b-state.a)/2;
  const action=fc===0?'zero':error<=state.epsilon?'precision':Math.sign(state.fa)!==Math.sign(fc)?'left':'right';
  return {a:state.a,b:state.b,fa:state.fa,fb:state.fb,c,fc,error,action,sign:fc===0?'zero':fc>0?'positive':'negative'};
 }
 function step(state,rawC,sign,action){
  let p,c;try{p=inspect(state);c=finite(rawC,'中点 c');}catch(error){return {status:'invalid',feedback:error.message};}
  if(!sign||!action)return {status:'incomplete',feedback:'请预测 f(c) 的符号和当前操作。'};
  if(Math.abs(c-p.c)>1e-9)return {status:'wrong',feedback:'请用 c=(a+b)/2 计算中点，允许绝对误差 10⁻⁹；实际推进采用公式值。'};
  if(sign!==p.sign)return {status:'wrong',feedback:`按公式中点 c=${format(p.c)} 计算，f(c)≈${format(p.fc)}，请重新判断符号。`};
  if(action!==p.action)return {status:'wrong',feedback:`先检查零值和位置误差界，再决定保留哪一半；当前半区间长度为 ${format(p.error)}，ε=${format(state.epsilon)}。`};
  const row={...p,n:state.n+1};
  if(action==='zero'||action==='precision')return {status:'correct',row,state:{...state,done:true,root:p.c,error:action==='zero'?0:p.error},feedback:action==='zero'?`当前数值计算 f(c)=0，返回 c=${format(p.c)}。`:`返回中点 ${format(p.c)}；保留区间中至少有一个根与它相距不超过 ${format(p.error)}≤ε。`};
  if(state.n>=24)return {status:'invalid',feedback:'已到本实验步数边界，请重新核查区间和误差设置。'};
  const next=action==='left'?{...state,b:p.c,fb:p.fc,n:state.n+1}:{...state,a:p.c,fa:p.fc,n:state.n+1};
  return {status:'correct',row,state:next,feedback:`保留 [${format(next.a)}, ${format(next.b)}]，含根区间长度减半。`};
 }
 return Object.freeze({families,nodes,format,analyse,checkInterval,checkFlow,begin,inspect,step});
});
