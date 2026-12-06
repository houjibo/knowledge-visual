(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'),require('./spatial-proof-model.js'));else root.KVCommonNormal=factory(root.KVSpaceIncidence,root.KVSpatialProof);})(typeof globalThis!=='undefined'?globalThis:this,function(G,P){
 'use strict';if(!G||!P)return null;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zero=v=>v.every(x=>x===0);
 const perpendicularToPlane=(l,f)=>!!l&&!!f&&!zero(l.d)&&!zero(f.n)&&zero(cross(l.d,f.n));
 function lineAngle(l,m){if(!l||!m||zero(l.d)||zero(m.d))return null;return Math.atan2(Math.hypot(...cross(l.d,m.d)),Math.abs(dot(l.d,m.d)))*180/Math.PI;}
 const cases=[['standard','底面α：AA1、BB1'],['middle','底面α：AA1、MM1'],['tilted','斜面ADE：AT、EU'],['reverse','底面α：AA1、B1B'],['coincident','底面α：AA1、A1A'],['first-fails','底面α：AB、BB1'],['second-fails','底面α：AA1、A1B1'],['skew','底面α：AA1、D1C1'],['both-oblique','底面α：AB1、DC1'],['different-planes','参考α与β：AA1、AD'],['line-only','参考线r：AB、AD'],['bad-line','底面α：AA、BB1']];
 const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
 const conditionLabels={aNormal:'a垂直于所选α',bNormal:'b也垂直于同一个α',distinct:'a、b为有效且不同的两条直线'};
 const relations={parallel:'平行',intersect:'相交',skew:'异面',coincident:'重合',undefined:'至少一条直线未定义'};
 const reasons={assumption:'反证法：反设已知不同的a、b不平行',construction:'b的垂足Q；过Q作与a同方向的线，若Q在a上取c=a，否则c∥a；反设使c≠b',incidence:'不同相交线定面；b不在α内，两个不同平面有公共点Q则有唯一交线d',bDefinition:'b⊥α的定义，且d在α内',aAngle:'a⊥α的定义及平移方向比较空间角：c与a同方向',planarUnique:'b、c、d同在γ内，平面内过Q垂直d的直线唯一',closure:'反证得到矛盾，排除a不平行b，得a∥b',picture:'投影上两条线都看起来竖直',target:'直接使用待证的同垂一面两线平行',normalUniqueness:'先用待证性质得到同点法线唯一，再拿它证明待证性质',lineOnly:'空间中只要同垂一条直线就互相平行',missingPlane:'不必先定γ，在空间中直接套平面垂线唯一性',reverse:'由a∥b倒推两线必同垂α'};
 const reasonNotes={normalUniqueness:'这会循环引用；本任务用同一平面内的垂线唯一性展开论证。',lineOnly:'空间内同垂一条线的两线可以相交或异面，必须核同一平面内的条件。',missingPlane:'先建立b、c、d同在γ内，才能用平面内过点垂线唯一性。'};
 const steps={
  assume:{text:'在两条不同直线a、b都垂直α的已知下，反设a不平行b。',reason:'assumption',needs:[]},
  construct:{text:'取Q=b∩α，过Q作与a同方向的c；若Q在a上取c=a。在反设下c≠b。',reason:'construction',needs:['assume']},
  section:{text:'b、c交于Q且不同，确定γ；γ≠α，且γ∩α=d经过Q。',reason:'incidence',needs:['construct']},
  bPerp:{text:'由b⊥α及d在α内，得到b⊥d。',reason:'bDefinition',needs:['section']},
  cPerp:{text:'由a⊥α及d在α内得a⊥d；c与a同方向，故c⊥d。',reason:'aAngle',needs:['section']},
  contradiction:{text:'b、c同在γ内且同过Q，又都垂直d，与平面内过点垂线唯一性矛盾。',reason:'planarUnique',needs:['bPerp','cPerp']},
  conclude:{text:'反设不成立，所以a∥b。',reason:'closure',needs:['contradiction']}
 };
 function config(raw={}){const c={caseKey:raw.caseKey===undefined?'standard':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};if(!cases.some(([k])=>k===c.caseKey)||!orientations.some(([k])=>k===c.orientation))throw new RangeError('请选择支持的实例与构型。');for(const [k,v]of Object.entries({l:4,w:3,h:2})){const n=raw[k]===undefined?v:raw[k];if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本任务尺寸取2至4的整数。');c[k]=n;}return c;}
 function build(raw={}){
  const c=config(raw),{l,w,h}=c,key=c.caseKey,base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
  if(key==='middle')Object.assign(base,{M:[l/2,w/2,0],M1:[l/2,w/2,h]});
  if(key==='tilted')Object.assign(base,{E:[l/2,0,l],F:[l/2,w,l],T:[2*h,0,-h],U:[l/2+2*h,0,l-h]});
  const rotate=p=>c.orientation==='xy'?p.slice():c.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],points=Object.fromEntries(Object.entries(base).map(([k,p])=>[k,rotate(p)]));
  const face=(name,names,patch)=>({name,definedBy:names,math:G.plane(...names.map(n=>points[n])),patch:patch.map(n=>points[n])});
  const alpha=key==='tilted'?face('α',['A','D','E'],['A','E','F','D']):face('α',['A','B','D'],['A','B','C','D']),beta=key==='different-planes'?face('β',['A','B','A1'],['A','B','B1','A1']):null;
  let ae=['A','A1'],be=['B','B1'];
  if(key==='middle')be=['M','M1'];if(key==='tilted'){ae=['A','T'];be=['E','U'];}if(key==='reverse')be=['B1','B'];if(key==='coincident')be=['A1','A'];if(key==='first-fails')ae=['A','B'];if(key==='second-fails')be=['A1','B1'];if(key==='skew')be=['D1','C1'];if(key==='both-oblique'){ae=['A','B1'];be=['D','C1'];}if(key==='different-planes')be=['A','D'];if(key==='line-only'){ae=['A','B'];be=['A','D'];}if(key==='bad-line')ae=['A','A'];
  // Canonical direction/anchor only choose a display segment on the same infinite line.
  function display(name,math,definedBy=[]){if(!math)return null;const sign=Math.sign(math.d.find(v=>v!==0)),unit=math.d.map(v=>sign*v/Math.max(...math.d.map(Math.abs))),t=dot(math.a,unit)/dot(unit,unit),p=math.a.map((v,i)=>v-t*unit[i]),axis=unit.findIndex(v=>Math.abs(v)===1),values=Object.values(points).map(p=>p[axis]),span=Math.max(...values)-Math.min(...values);return {name,definedBy,math,p,q:p.map((v,i)=>v+span*unit[i])};}
  const selected=(name,ends)=>display(name,G.line(...ends.map(k=>points[k])),ends),a=selected('a',ae),b=selected('b',be),r=key==='line-only'?selected('r',['A','A1']):null;
  const relation=G.lineRelation(a?.math,b?.math),conditions={aNormal:perpendicularToPlane(a?.math,alpha.math),bNormal:perpendicularToPlane(b?.math,alpha.math),distinct:!!a&&!!b&&relation!=='coincident'},canApply=Object.values(conditions).every(Boolean);
  const feet={a:conditions.aNormal?G.linePlane(a.math,alpha.math).intersection:null,b:conditions.bNormal?G.linePlane(b.math,alpha.math).intersection:null};
  const Q=b?G.linePlane(b.math,alpha.math).intersection:null,auxiliary=Q&&a?display('c',{a:Q.slice(),d:a.math.d.slice()}):null;
  const refs=(key==='tilted'?[['A','D'],['A','E'],['A','F']]:[['A','B'],['A','D'],['A','C']]).map(ends=>({name:ends.join(''),math:G.line(...ends.map(k=>points[k]))}));
  const angles={ab:lineAngle(a?.math,b?.math),a:refs.map(r=>lineAngle(a?.math,r.math)),b:refs.map(r=>lineAngle(b?.math,r.math))};
  const explanations={standard:'两条不同直线都垂直同一个α，其垂足分别在A、B。',middle:'b的垂足M在面片内部，不是长方体的一条棱；性质前提仍成立。',tilted:'α是斜平面，a、b都不必竖直；方向相反或画面不呈直角都不改变真实关系。',reverse:'把BB1反向命名为B1B没有换直线，不改变垂足、垂直或平行关系。',coincident:'a、b都是同一条法线，两个垂足也重合；本任务要求两条不同直线，不把重合计为严格平行。','first-fails':'a在α内，不垂α；本例两线在B相交。','second-fails':'b与α平行，不垂α；本例a、b在A1相交。',skew:'a、b的空间方向角为90°，但它们异面。空间垂直不要求实际相交；b不垂α，不能套本性质。','both-oblique':'两线均不垂α，却实际平行。缺少充分条件不等于结论必假，此例不是原性质的反例。','different-planes':'a⊥α而b⊥β，β与α不同；b不垂所选α，两线在A相交。','line-only':'a、b都垂直参考线r，但它们在A相交。只同垂一条直线不能推出空间两线平行。','bad-line':'重复点A、A不能定义a，不绘制a或给它指定角度。'};
  return {config:c,signature:'normal:'+JSON.stringify(c),points,selection:{a:ae,b:be},alpha,beta,a,b,r,feet,Q,auxiliary,refs,angles,conditions,canApply,relation,explanation:explanations[key]};
 }
 function judge(scene,raw={}){const keys=['aNormal','bNormal','distinct','canApply'],parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);return {valid,parts,passed:valid&&Object.values(parts).every(Boolean)};}
 return Object.freeze({cases,orientations,conditionLabels,relations,reasons,reasonNotes,steps,config,build,judge,lineAngle,perpendicularToPlane,...P.create({conditionLabels,steps,reasons})});
});
