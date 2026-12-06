(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSpaceIncidence=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,t)=>a.map(x=>x*t),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zero=a=>a.every(x=>x===0);
 function point(p){if(!Array.isArray(p)||p.length!==3||!p.every(x=>Number.isFinite(x)&&Math.abs(x)<=16&&Number.isInteger(2*x)))throw new RangeError('坐标须为−16至16内的整数或半整数。');return p.slice();}
 function line(a,b){a=point(a);b=point(b);return zero(sub(b,a))?null:{a,d:sub(b,a)};}
 function plane(a,b,c){a=point(a);b=point(b);c=point(c);const n=cross(sub(b,a),sub(c,a));return zero(n)?null:{a,n};}
 const onLine=(p,l)=>!!l&&zero(cross(sub(point(p),l.a),l.d));
 const onPlane=(p,f)=>!!f&&dot(sub(point(p),f.a),f.n)===0;
 function lineRelation(l,m){if(!l||!m)return 'undefined';if(zero(cross(l.d,m.d)))return zero(cross(sub(m.a,l.a),l.d))?'coincident':'parallel';return dot(sub(m.a,l.a),cross(l.d,m.d))===0?'intersect':'skew';}
 function linePlane(l,f){if(!l||!f)return {relation:'undefined',intersection:null};const den=dot(l.d,f.n),num=dot(sub(f.a,l.a),f.n);return den===0?{relation:num===0?'contained':'parallel',intersection:null}:{relation:'intersect',intersection:add(l.a,mul(l.d,num/den))};}
 function planeRelation(f,g){if(!f||!g)return {relation:'undefined',intersection:null};const d=cross(f.n,g.n);if(zero(d))return {relation:dot(sub(g.a,f.a),f.n)===0?'coincident':'parallel',intersection:null};const a=mul(add(mul(cross(g.n,d),dot(f.n,f.a)),mul(cross(d,f.n),dot(g.n,g.a))),1/dot(d,d));return {relation:'intersect',intersection:{a,d}};}
 const labels={on:'在对象上／面内',outside:'在对象外',intersect:'相交',parallel:'平行',skew:'异面',coincident:'重合',contained:'整条直线在平面内',undefined:'对象未定义',unique:'唯一平面',multiple:'不唯一（可有多个平面）',single:'唯一公共直线',infinite:'无穷多条公共直线',none:'没有公共直线',equal:'两角相等',supplement:'两角互补',neither:'既不相等也不互补'};
 const catalog={
  definitions:{title:'位置定义',rule:'直线向两端无限延伸；平面向各方向无限延伸。异面线不共面。屏幕上的交叉不等于空间相交。',cases:[['point-line-on','点在直线上'],['point-line-out','点与直线对照'],['point-plane-on','点与平面'],['point-plane-out','点与平面对照'],['lines-intersect','两条相邻棱所在直线'],['lines-parallel','两条对边所在直线'],['lines-skew','两条空间直线'],['skew-crossing','投影交叉的两条线'],['lines-coincident','分离线段所在直线'],['line-contained','直线与平面'],['line-cross','直线穿过平面'],['line-outside-cross','面片之外的交点'],['line-parallel','直线与平面对照'],['planes-cross','两个相邻面所在平面'],['planes-parallel','上下底所在平面'],['planes-coincident','不同命名的同一平面'],['bad-line','重复端点'],['bad-plane','共线的三个定面点']]},
  three:{title:'事实1 · 三点定面',rule:'经过不在同一直线上的三个点，有且只有一个平面。',cases:[['noncollinear','A、B、D'],['collinear','A、M、B'],['repeated','A、A、B']]},
  two:{title:'事实2 · 两点落面',rule:'一条直线上的两个不同点在一个平面内，则这条直线在该平面内。',cases:[['two-in','两个不同点都在面内'],['one-in','过一个面内点的穿面线'],['repeat-in','同一面内点重复选择'],['off-plane','两个点都在面外']]},
  planes:{title:'事实3 · 平面交线',rule:'两个不重合的平面有一个公共点，则它们有且只有一条过该点的公共直线。',cases:[['shared','不重合平面与公共点A'],['parallel','上下底平面与候选点A'],['coincident','同一平面重复命名'],['wrong-point','相邻平面与候选点C']]},
  transitive:{title:'事实4 · 平行传递',rule:'平行于同一条直线的两条不同直线互相平行。本任务把重合另列。',cases:[['common','两线平行同一参考线'],['one-fails','一个平行条件不满足'],['same-line','两次选到同一直线'],['different-reference','两条参考线不同'],['still-parallel','缺前提但两线仍平行']]},
  angles:{title:'对应平行角',rule:'两个角的两边分别对应平行，则这两个角相等或互补。注意射线方向；90°时两个关系同时成立。',cases:[['paired','两对边分别平行'],['one-pair','只有一对边平行'],['rotate-both','两角同转，缺对应平行前提']]}
 };
 function build(raw={}){
  const task=raw.task===undefined?'definitions':raw.task;if(!catalog[task])throw new RangeError('未知任务。');
  const key=raw.case===undefined?catalog[task].cases[0][0]:raw.case;if(!catalog[task].cases.some(c=>c[0]===key))throw new RangeError('未知对照。');
  const size={};for(const k of ['a','b','c']){const v=raw[k]===undefined?({a:4,b:3,c:2})[k]:raw[k];if(!Number.isInteger(v)||v<2||v>4)throw new RangeError('长方体尺寸取2至4的整数。');size[k]=v;}
  const {a,b,c}=size,P={A:[0,0,0],B:[a,0,0],C:[a,b,0],D:[0,b,0],A1:[0,0,c],B1:[a,0,c],C1:[a,b,c],D1:[0,b,c],M:[a/2,0,0]};
  const L=(id,n1,n2)=>({id,name:n1+n2,a:P[n1],b:P[n2],math:line(P[n1],P[n2])});
  const F=(id,names,polygon)=>({id,name:names.join(''),polygon:polygon.map(n=>P[n]),math:plane(...names.map(n=>P[n]))});
  const base=()=>F('alpha',['A','B','D'],['A','B','C','D']),side=()=>F('beta',['A','B','A1'],['A','B','B1','A1']),top=()=>F('beta',['A1','B1','D1'],['A1','B1','C1','D1']);
  const s={task,key,size,points:P,lines:[],planes:[],marks:[],premise:true,answers:[],options:[],question:'',premiseQuestion:'本例所选对象与核点是否满足这条事实的全部前提？',explanation:'',rule:catalog[task].rule};
  const lineCase=(l,m)=>{s.lines=[l,m];s.answers=[lineRelation(l.math,m.math)];s.options=['intersect','parallel','skew','coincident','undefined'];s.question='两条无限直线的实际关系是什么？';};
  const linePlaneCase=(l,f)=>{s.lines=[l];s.planes=[f];const r=linePlane(l.math,f.math);s.answers=[r.relation];if(r.intersection)s.marks.push({name:'交点X',p:r.intersection});s.options=['contained','intersect','parallel','undefined'];s.question='整条直线与无限平面的实际关系是什么？';};
  const planesCase=(f,g)=>{s.planes=[f,g];const r=planeRelation(f.math,g.math);s.answers=[r.relation];s.options=['intersect','parallel','coincident','undefined'];s.question='两个无限平面的实际关系是什么？';if(r.intersection){const d=mul(r.intersection.d,1/Math.max(...r.intersection.d.map(Math.abs)));s.lines.push({id:'intersection',name:'公共线',a:add(r.intersection.a,mul(d,-1)),b:add(r.intersection.a,mul(d,5)),math:r.intersection});}return r;};
  if(task==='definitions'){
   s.premiseQuestion='题中要判断的直线／平面是否都有定义？';
   if(key.startsWith('point-line')){const l=L('l','A','B'),p=key.endsWith('-on')?P.M:P.D;s.lines=[l];s.marks=[{name:'P',p}];s.answers=[onLine(p,l.math)?'on':'outside'];s.options=['on','outside'];s.question='点P是否在无限直线AB上？';}
   else if(key.startsWith('point-plane')){const f=base(),p=key.endsWith('-on')?P.M:P.A1;s.planes=[f];s.marks=[{name:'P',p}];s.answers=[onPlane(p,f.math)?'on':'outside'];s.options=['on','outside'];s.question='点P是否在无限平面ABD内？';}
   else if(key==='lines-intersect')lineCase(L('l','A','B'),L('m','B','C'));
   else if(key==='lines-parallel')lineCase(L('l','A','B'),L('m','D','C'));
   else if(key==='lines-skew')lineCase(L('l','A','B'),L('m','C','C1'));
   else if(key==='skew-crossing'){P.K=[a/2-b/2,b,-b/2];P.K1=[a/2-b/2,b,c-b/2];lineCase(L('l','A','B'),L('m','K','K1'));s.explanation='第一视向下两线投影交叉；K、K1的y坐标与AB不同，不能由投影交叉断言空间相交。切换视向核对。';}
   else if(key==='lines-coincident'){P.E=[2*a,0,0];P.F=[3*a,0,0];lineCase(L('l','A','B'),L('m','E','F'));s.explanation='AB与EF线段互不接触，延伸后却是同一条直线。';}
   else if(key==='line-contained')linePlaneCase(L('l','A','B'),base());
   else if(key==='line-cross')linePlaneCase(L('l','A','A1'),base());
   else if(key==='line-outside-cross'){P.E=[2*a,b/2,-c];P.F=[2*a,b/2,c];linePlaneCase(L('l','E','F'),base());s.explanation='交点X在所画底面四边形之外，但仍在无限平面ABD内；显示片边界不是平面边界。';}
   else if(key==='line-parallel')linePlaneCase(L('l','A1','B1'),base());
   else if(key==='planes-cross')planesCase(base(),side());
   else if(key==='planes-parallel')planesCase(base(),top());
   else if(key==='planes-coincident')planesCase(base(),F('beta',['C','B','A'],['A','B','C','D']));
   else if(key==='bad-line'){lineCase(L('l','A','A'),L('m','B','C'));s.premise=false;}
   else if(key==='bad-plane'){s.marks=['A','M','B'].map(name=>({name,p:P[name]}));s.planes=[F('alpha',['A','M','B'],['A','M','B'])];s.premise=false;s.answers=['undefined'];s.options=['undefined','unique'];s.question='A、M、B是否定义了唯一平面？';}
  }else if(task==='three'){
   const names=key==='noncollinear'?['A','B','D']:key==='collinear'?['A','M','B']:['A','A','B'];s.marks=names.map((name,i)=>({name:'所选'+(i+1)+'：'+name,p:P[name]}));s.premise=!!plane(...names.map(n=>P[n]));s.planes=s.premise?[base()]:[base(),side()];s.lines=[L('l','A','B')];s.answers=[s.premise?'unique':'multiple'];s.options=['unique','multiple'];s.question='经过所选点的平面是否唯一？';s.explanation=s.premise?'三点不共线，确定唯一平面；图中只画其中一片。':'共线或重复点不满足前提。图示两个不同平面都经过所选点，还有其他平面；不能强行用这些点生成一个唯一平面。';
  }else if(task==='two'){
   const l=key==='one-in'?L('l','A','A1'):key==='off-plane'?L('l','A1','B1'):L('l','A','B');const samples=key==='two-in'?[P.A,P.B]:key==='one-in'?[P.A,P.A1]:key==='off-plane'?[P.A1,P.B1]:[P.A,P.A];linePlaneCase(l,base());s.marks=samples.map((p,i)=>({name:'核点'+(i+1),p}));s.premise=!zero(sub(samples[0],samples[1]))&&samples.every(p=>onLine(p,l.math)&&onPlane(p,s.planes[0].math));s.explanation=key==='repeat-in'?'重复选择A不算两个不同点，不能直接用此事实；但本例直线AB实际上仍在平面内。':'检查两个点是否不同、是否都在同一条线及平面内；只有一个面内点时，线可以穿出平面。';
  }else if(task==='planes'){
   const r=planesCase(base(),key==='parallel'?top():key==='coincident'?F('beta',['C','B','A'],['A','B','C','D']):side());const p=key==='wrong-point'?P.C:P.A;s.marks=[{name:'候选公共点P',p}];s.premise=r.relation!=='coincident'&&s.planes.every(f=>onPlane(p,f.math));s.answers=[r.relation==='intersect'?'single':r.relation==='coincident'?'infinite':'none'];s.options=['single','infinite','none'];s.question='两个平面实际有多少条公共直线？';s.explanation=key==='wrong-point'?'所选P不在两个平面内，不能按这组选定前提直接套用；但两平面仍实际相交于AB。另取公共点A可重新建立前提；所选前提不满足，不等于结论必假。':key==='coincident'?'重合平面含无穷多条公共直线，不能只把显示轮廓当交线。':'公共点须实际属于两个不重合平面；平行平面没有公共点。';
  }else if(task==='transitive'){
   const l=L('l','D','C'),m=key==='one-fails'?L('m','C','C1'):key==='same-line'?L('m','C','D'):key==='different-reference'?L('m','A','A1'):L('m','D1','C1');lineCase(l,m);const ref=key==='still-parallel'?L('r','A','A1'):L('r','A','B');s.lines.push(ref);const ref2=key==='different-reference'?L('r2','D','D1'):ref;if(ref2!==ref)s.lines.push(ref2);s.premise=ref===ref2&&lineRelation(l.math,m.math)!=='coincident'&&lineRelation(l.math,ref.math)==='parallel'&&lineRelation(m.math,ref.math)==='parallel';s.explanation='r为第一条参考线；另有r2时表示第二条参考线。核同一参考线、两条不同直线及各自的平行关系；缺少任一条件只能说不能直接套用本事实，仍须另看实际关系。';
  }else{
   const theta=raw.theta===undefined?60:raw.theta,flip=raw.flip===undefined?'none':raw.flip;if(![30,60,90,120,150].includes(theta)||!['none','first','second','both'].includes(flip))throw new RangeError('角度或射线方向超出本任务范围。');
   const first=[0,theta],second=[['first','both'].includes(flip)?180:0,theta+(['second','both'].includes(flip)?180:0)];if(key==='one-pair')second[1]+=30;if(key==='rotate-both'){second[0]+=30;second[1]+=30;}
   const ray=d=>[Math.cos(d*Math.PI/180),Math.sin(d*Math.PI/180)];const beta=Math.acos(Math.max(-1,Math.min(1,dot(ray(second[0]),ray(second[1])))))*180/Math.PI;s.angles={theta,beta,first,second,flip};s.premise=key==='paired';s.answers=[];if(Math.abs(beta-theta)<1e-8)s.answers.push('equal');if(Math.abs(beta+theta-180)<1e-8)s.answers.push('supplement');if(!s.answers.length)s.answers=['neither'];s.options=['equal','supplement','neither'];s.question='此例两角实际满足哪些关系？选择所有成立项。';s.explanation='把射线整体平移来比较方向：一边反向把角换成补角，两边同时反向仍相等。90°时相等与互补都成立。前提不足只表示不能套用定理，不表示两角必不相等。';
  }
  return s;
 }
 function judge(scene,answer={}){const validPremise=['yes','no'].includes(answer.premise),answers=Array.isArray(answer.conclusions)?answer.conclusions:[];const valid=validPremise&&answers.length>0&&new Set(answers).size===answers.length&&answers.every(k=>scene.options.includes(k));return {valid,premise:validPremise&&((answer.premise==='yes')===scene.premise),conclusion:valid&&answers.length===scene.answers.length&&answers.every(k=>scene.answers.includes(k)),passed:valid&&((answer.premise==='yes')===scene.premise)&&answers.length===scene.answers.length&&answers.every(k=>scene.answers.includes(k))};}
 return Object.freeze({point,line,plane,onLine,onPlane,lineRelation,linePlane,planeRelation,build,judge,catalog,labels});
});
