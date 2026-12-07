(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVVectorContext=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
// Source quantities are bounded integers; translated points and midpoints are exact halves.
// Free rational answers use BigInt equality, including units/semantics checked separately.
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),clean=x=>x===0?0:x;
const add=(a,b)=>a.map((x,i)=>clean(x+b[i])),sub=(a,b)=>a.map((x,i)=>clean(x-b[i])),mul=(k,a)=>a.map(x=>clean(k*x)),same=(a,b)=>a.every((x,i)=>x===b[i]);
const directions={zero:{name:'零段 / 零力（无方向）',v:[0,0]},E:{name:'东',v:[1,0]},NE:{name:'东北45°',v:[1,1]},N:{name:'北',v:[0,1]},NW:{name:'西北45°',v:[-1,1]},W:{name:'西',v:[-1,0]},SW:{name:'西南45°',v:[-1,-1]},S:{name:'南',v:[0,-1]},SE:{name:'东南45°',v:[1,-1]}};
const directionChoices={zero:'零向量，没有确定方向',E:'东',W:'西',N:'北',S:'南',NE:'东北象限（不必为45°）',NW:'西北象限（不必为45°）',SW:'西南象限（不必为45°）',SE:'东南象限（不必为45°）'};
const kinds={route:'位移路线',force:'共点力',midline:'三角形中位线'};
const presets={route34:{name:'路线：东3、北4',kind:'route',d1:'E',n1:3,d2:'N',n2:4},return:{name:'路线：走后返回',kind:'route',d1:'E',n1:3,d2:'W',n2:3},diagonalReturn:{name:'路线：斜向返回',kind:'route',d1:'NE',n1:2,d2:'SW',n2:2},noWalk:{name:'路线：两段均为零',kind:'route',d1:'zero',n1:0,d2:'zero',n2:0},mixed:{name:'路线：轴向与斜向',kind:'route',d1:'S',n1:2,d2:'NE',n2:3},force34:{name:'力：东3、北4',kind:'force',d1:'E',n1:3,d2:'N',n2:4},forceCancel:{name:'力：非零力相消',kind:'force',d1:'E',n1:2,d2:'W',n2:2},forceZero:{name:'力：两个零力',kind:'force',d1:'zero',n1:0,d2:'zero',n2:0},forceDiagonal:{name:'力：含斜向分量',kind:'force',d1:'NW',n1:4,d2:'SE',n2:1},triangle:{name:'中位线：非退化三角形',kind:'midline',ax:-2,ay:-1,bx:2,by:-1,cx:0,cy:3},reverse:{name:'中位线：负向底边',kind:'midline',ax:2,ay:2,bx:3,by:-2,cx:-3,cy:1},collinear:{name:'退化：三点共线',kind:'midline',ax:0,ay:0,bx:2,by:0,cx:3,cy:0},coincident:{name:'退化：B与C重合',kind:'midline',ax:0,ay:2,bx:1,by:0,cx:1,cy:0}};
function numeric(raw){if(typeof raw!=='number'&&typeof raw!=='string')return null;const s=String(raw).trim().replace(/[−－]/g,'-');return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)&&Number.isFinite(Number(s))?Number(s):null;}
function gcd(a,b){a=a<0n?-a:a;while(b)[a,b]=[b,a%b];return a;}
function parse(raw){
 if(typeof raw!=='string'&&typeof raw!=='number')return null;const s=String(raw).trim().replace(/[−－]/g,'-');if(!s||s.length>24)return null;let n,d;
 if(/^[+-]?\d{1,4}\/\d{1,4}$/.test(s)){[n,d]=s.split('/').map(BigInt);if(d===0n)return null;}
 else if(/^[+-]?(?:\d{1,4}(?:\.\d{1,4})?|\.\d{1,4})$/.test(s)){const a=s.replace(/^[+-]/,'').split('.');d=10n**BigInt((a[1]||'').length);n=BigInt((a[0]||'0')+(a[1]||''))*(s[0]==='-'?-1n:1n);}
 else return null;if((n<0n?-n:n)>256n*d)return null;const g=gcd(n,d);return{n:n/g,d:d/g};
}
const equals=(r,n)=>!!r&&r.n*2n===BigInt(n*2)*r.d;
function format(n){return Number.isInteger(n)?String(clean(n)):String(n*2)+'/2';}
const text=v=>'('+v.map(format).join(', ')+')';
// Signs, not an atan2 tolerance: a quadrant is not necessarily a compass diagonal.
function quadrant(v){if(same(v,[0,0]))return'zero';if(v[0]===0)return v[1]>0?'N':'S';if(v[1]===0)return v[0]>0?'E':'W';return(v[1]>0?'N':'S')+(v[0]>0?'E':'W');}
const seg=(name,a,b,kind='given',color='blue',arrow=true)=>({name,a,b,kind,color,arrow});
function fit(points){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);return{cx:(loX+hiX)/2,cy:(loY+hiY)/2,unit:Math.min(260/Math.max(6,hiX-loX),200/Math.max(6,hiY-loY))};}
function snapshot(raw){
 if(!raw||typeof raw!=='object'||!own(kinds,raw.kind))return{ok:false,field:'kind',message:'请选择有效情境。'};if(!['zero','shift'].includes(raw.origin))return{ok:false,field:'origin',message:'请选择有效的整体平移/绘图锚点。'};
 const kind=raw.kind,o=raw.origin==='shift'?[1.5,-.5]:[0,0],s={ok:true,kind,o,unit:kind==='route'?'km':kind==='force'?'N':'u',source:[],reference:[]};
 if(kind==='midline'){
  const q={};for(const k of ['ax','ay','bx','by','cx','cy']){const n=numeric(raw[k]);if(n===null||!Number.isInteger(n)||Math.abs(n)>3)return{ok:false,field:k,message:'局部坐标须为−3至3整数；空白不是零。'};q[k]=n;}
  const A=add(o,[q.ax,q.ay]),B=add(o,[q.bx,q.by]),C=add(o,[q.cx,q.cy]),AB=sub(B,A),AC=sub(C,A),cross=AB[0]*AC[1]-AB[1]*AC[0];
  if(cross===0)return{ok:false,field:'ax',message:'三点共线或重合，不能应用为三角形。即使中点代数式成立，也不能据零向量给方向或证明两直线平行。'};
  Object.assign(s,{A,B,C,M:mul(.5,add(A,B)),N:mul(.5,add(A,C)),R:mul(.5,sub(C,B)),BC:sub(C,B),cross});
  s.source=[seg('AB',A,B,'edge','blue',false),seg('AC',A,C,'edge','red',false),seg('BC',B,C,'edge','gray',false)];s.reference=[seg('MN',s.M,s.N,'reference','green'),seg('BC有向',B,C,'reference','purple')];
 }else{
  const vs=[];for(const i of [1,2]){const d=raw['d'+i],n=numeric(raw['n'+i]);if(!own(directions,d))return{ok:false,field:'d'+i,message:'请选择本段/本力的方位，零量不指定方向。'};
   if(n===null||!Number.isInteger(n)||(d==='zero'?n!==0:n<1||n>4))return{ok:false,field:'n'+i,message:d==='zero'?'零段/零力的大小系数须主动填0。':'非零大小系数须为1至4整数；轴向为n，斜向为n√2。'};
   vs.push(mul(n,directions[d].v));s['d'+i]=d;s['n'+i]=n;}
  const [u,v]=vs,R=add(u,v);Object.assign(s,{u,v,R,D:R[0]**2+R[1]**2,dir:quadrant(R),E:add(o,R)});
  if(kind==='route'){
   const diag=d=>d!=='zero'&&directions[d].v.every(x=>x!==0);s.p=(diag(s.d1)?0:s.n1)+(diag(s.d2)?0:s.n2);s.q=(diag(s.d1)?s.n1:0)+(diag(s.d2)?s.n2:0);
   s.interpret=s.p===0&&s.q===0?'noWalk':same(R,[0,0])?'returned':'moved';s.source=[seg('第1段',o,add(o,u),'given','blue'),seg('第2段',add(o,u),s.E,'given','red')];s.reference=[seg('总位移',o,s.E,'reference','green')];
  }else{s.balance=mul(-1,R);s.source=[seg('F1',o,add(o,u),'given','blue'),seg('F2',o,add(o,v),'given','red')];s.reference=[seg('合力R',o,add(o,R),'reference','green'),seg('平衡力F3',o,add(o,s.balance),'reference','purple')];}
 }
 s.points=[...(kind==='force'?[o]:[[0,0],o]),...s.source.concat(s.reference).flatMap(x=>[x.a,x.b])];s.fit=fit(s.points);return s;
}
// Fields are blank on creation. Shared field definitions supply labels and semantic distractors.
function schemas(s){
 const select=(id,label,choices,expected)=>({id,label,choices,expected}),number=(id,label,n)=>({id,label,n});
 const unit=select('unit','模型中向量分量的单位',{km:'km（长度）',N:'N（力）',u:'u（本题坐标长度单位）'},s.unit);
 const assumptions=select('assumption','情境模型采用的前提',{fiction:'虚构两段路线，不是真实测量',pointInertial:'惯性系、质点、两个平面共点外力，其余已计入/忽略',triangle:'三点构成非退化三角形，M/N分别是AB/AC中点',rigid:'不同作用点刚体，只看合力就能判断整体平衡',anyThree:'任意三点，包括共线/重合，都可当三角形'},s.kind==='route'?'fiction':s.kind==='force'?'pointInertial':'triangle');
 const object=select('object','先确定要建立什么模型',{displacement:'每段位移向量',force:'两个共点力向量',midpoints:'两个中点的位置及MN位移',distance:'两段路程相加当成向量',position:'把终点位置直接当位移'},s.kind==='route'?'displacement':s.kind==='force'?'force':'midpoints');
 const axes=select('axes','采用的坐标约定',{eastNorth:'东为+x，北为+y',cartesian:'题图的直角坐标系，x向右、y向上',northEast:'北为+x，东为+y',screen:'屏幕向下为+y'},s.kind==='midline'?'cartesian':'eastNorth');
 const model=[object,unit,axes,assumptions],solution=[];
 if(s.kind==='midline'){
  model.push(number('mx','中点M的x坐标',s.M[0]),number('my','中点M的y坐标',s.M[1]),number('nx','中点N的x坐标',s.N[0]),number('ny','中点N的y坐标',s.N[1]),select('relation','从A出发的向量关系',{difference:'MN = AN − AM',reverse:'MN = AM − AN',sum:'MN = AN + AM',positions:'MN等于N的位置坐标'},'difference'),select('halves','中点条件如何转成有向关系',{bothHalf:'AM = AB/2 且 AN = AC/2',swap:'AM = AC/2 且 AN = AB/2',lengths:'只知道长度为半，就任取向量方向'},'bothHalf'));
  solution.push(number('rx','所求MN的x分量',s.R[0]),number('ry','所求MN的y分量',s.R[1]),number('coefficient','MN = k·BC中的k',.5),select('interpret','怎样回到几何结论？',{parallelHalf:'BC非零，MN与BC同向平行，长度为其一半',zeroParallel:'零向量有确定方向，故任意两条线都平行',reverse:'MN与BC反向，长度为其一半',examples:'几个图相同，所以已经完成任意构造的自由证明'},'parallelHalf'),select('reason','支持结论的有向推导',{subtractHalves:'MN = AN−AM = (AC−AB)/2 = BC/2，且BC非零',sumHalves:'MN = (AC+AB)/2',positions:'直接把M的位置向量当MN',degenerate:'即使B=C，也有两条直线平行'},'subtractHalves'));
 }else{
  for(const [i,v]of [[1,s.u],[2,s.v]])for(const [j,c]of [['x',0],['y',1]])model.push(number('u'+i+j,(s.kind==='route'?'第'+i+'段位移':'F'+i)+'的'+j+'分量',v[c]));
  model.push(select('relation','合成关系',{sum:s.kind==='route'?'d = d1 + d2':'R = F1 + F2',subtract:s.kind==='route'?'d = d1 − d2':'R = F1 − F2',length:'把两个大小相加就作为向量'},'sum'));
  solution.push(number('rx',(s.kind==='route'?'总位移d':'合力R')+'的x分量',s.R[0]),number('ry',(s.kind==='route'?'总位移d':'合力R')+'的y分量',s.R[1]),number('normD','模写成√D '+s.unit+'，根号内整数D',s.D),select('direction','当前合向量的方向',directionChoices,s.dir));
  if(s.kind==='route')solution.push(number('ex','终点E的x坐标（位置）',s.E[0]),number('ey','终点E的y坐标（位置）',s.E[1]),number('pathP','总路程 p+q√2 km 中的p',s.p),number('pathQ','总路程 p+q√2 km 中的q',s.q),select('interpret','这次运动说明什么？',{noWalk:'两段都为零，这次没有走动',returned:'走过非零路程后回到起点；位移零不代表没走',moved:'终点不同于起点；路程是两段长度之和',alwaysStill:'只要位移为零，就一直没动',endpoint:'位移就是终点位置，与起点无关'},s.interpret));
  else solution.push(number('bx','追加平衡力F3的x分量',s.balance[0]),number('by','追加平衡力F3的y分量',s.balance[1]),select('current','只看原来的两个力，能判断什么？',{zero:'合力为零；在惯性系速度不变，但不一定静止',nonzero:'合力非零，不满足质点合外力为零的平衡条件',still:'合力零就一定静止',noForce:'合力零说明各个力都为零'},s.dir==='zero'?'zero':'nonzero'),select('interpret','追加F3后怎样解释？',{balance:'F3 = −R使总力为零；惯性系中速度保持不变',same:'F3 = R也一定使总力为零',trajectory:'只凭这些力就能算出具体速度和运动轨迹',torque:'可推广到任意不同作用点刚体，且不用考虑力矩'},'balance'));
 }
 return{model,solution};
}
function check(s,a,phase){
 if(!s||!s.ok||!a||typeof a!=='object')return{ok:false,field:'object',message:'请先应用有效情境再主动建模。'};
 for(const f of schemas(s)[phase]){
  if(f.choices){if(a[f.id]!==f.expected)return{ok:false,field:f.id,message:'请检查“'+f.label+'”：对象、单位、坐标、前提与有向关系必须对应原情境；最终数字碰巧正确不能掩盖模型或解释错误。'};}
  else{const r=parse(a[f.id]);if(!r)return{ok:false,field:f.id,message:'请主动填精确数值（绝对值≤256，整数/至多4位小数/分数）；空白不是零。'};if(!equals(r,f.n))return{ok:false,field:f.id,message:'“'+f.label+'”不符。请区分原数据、位置与位移、反序向量及路程/模，不自动改写你的输入。'};}
 }
 return{ok:true,message:phase==='model'?'本次对象、单位、前提和主动模型已核对；请继续求解和解释。':'本次有限情境的建模、求解与解释已核对；不记录主题完成，也不代表开放建模或迁移已掌握。'};
}
function preview(s,a){
 if(!s||!s.ok||!a||typeof a!=='object')return{ok:false,segments:[]};const ids=s.kind==='midline'?['mx','my','nx','ny']:['u1x','u1y','u2x','u2y'],q=[];
 for(const k of ids){const r=parse(a[k]);if(!r)return{ok:false,segments:[]};q.push(Number(r.n)/Number(r.d));}
 let segments,points;if(s.kind==='midline'){const M=q.slice(0,2),N=q.slice(2);segments=[...s.source,seg('我的MN',M,N,'learner','purple')];points=[M,N];}
 else{const u=q.slice(0,2),v=q.slice(2),end=add(s.o,add(u,v));segments=[seg('我的第1向量',s.o,add(s.o,u),'learner','blue'),seg('我的第2向量',s.kind==='route'?add(s.o,u):s.o,s.kind==='route'?end:add(s.o,v),'learner','red'),seg('我的合向量',s.o,end,'learner','purple')];points=segments.flatMap(x=>[x.a,x.b]);}
 return{ok:true,segments,fit:fit(s.points.concat(points))};
}
return Object.freeze({kinds,directions,directionChoices,presets,snapshot,schemas,gradeModel:(s,a)=>check(s,a,'model'),gradeSolution:(s,a)=>check(s,a,'solution'),preview,parse,equals,format,text,fit,add,sub,mul,same,quadrant});
});
