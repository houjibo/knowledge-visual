(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'),require('./spatial-proof-model.js'));else root.KVPlaneSections=factory(root.KVSpaceIncidence,root.KVSpatialProof);})(typeof globalThis!=='undefined'?globalThis:this,function(G,P){
 'use strict';if(!G||!P)return null;
 const cases=[['standard','标准合法截面'],['inclined','斜截面γ合法'],['middle','中间截面γ合法'],['missing-parallel','α、β片外相交，截线仍平行'],['cross-lines','两条截线相交'],['same-lines','不同平面截得同一直线'],['same-planes','α、β重合'],['gamma-parallel','γ平行于α、β'],['gamma-alpha','γ与α重合'],['gamma-beta','γ与β重合']];
 const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
 const conditionLabels={parallel:'α、β严格平行且无公共点',cutAlpha:'γ与α相交于唯一公共直线a',cutBeta:'γ与β相交于唯一公共直线b'};
 const relations={parallel:'平行',intersect:'相交',coincident:'重合',skew:'异面',undefined:'至少一条截线不唯一，关系未定义'};
 const reasons={planeDefinition:'已知α∥β及两平面平行的定义',containment:'已知γ∩α=a、γ∩β=b，两条截线都属于γ',contradiction:'若P∈a∩b，则P同在α、β内，与α∩β为空矛盾（反证）',lineDefinition:'同一平面内不同且无公共点的两线平行',picture:'只凭投影上看起来不相交',target:'直接使用待证的a∥b',reverse:'由a∥b反推α∥β',spatialNonintersection:'空间两线只要不相交就平行'};
 const steps={separate:{text:'α与β没有公共点。',reason:'planeDefinition',needs:[]},coplanar:{text:'a、b同在平面γ内。',reason:'containment',needs:[]},disjoint:{text:'假设a、b有公共点会使α、β有公共点，故两线无公共点且不重合。',reason:'contradiction',needs:['separate']},parallel:{text:'由共面和无公共点得到a∥b。',reason:'lineDefinition',needs:['coplanar','disjoint']}};
 function config(raw={}){const c={caseKey:raw.caseKey===undefined?'standard':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};if(!cases.some(([k])=>k===c.caseKey)||!orientations.some(([k])=>k===c.orientation))throw new RangeError('请选择支持的实例与构型。');for(const [k,v]of Object.entries({l:4,w:3,h:2})){const n=raw[k]===undefined?v:raw[k];if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本任务尺寸取2至4的整数。');c[k]=n;}return c;}
 function build(raw={}){
  const c=config(raw),{l,w,h}=c,key=c.caseKey,base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
  if(key==='middle')Object.assign(base,{I:[0,w/2,0],J:[l,w/2,0],I1:[0,w/2,h],J1:[l,w/2,h]});
  if(key==='missing-parallel')Object.assign(base,{C2:[l,w,h+w],D2:[0,w,h+w]});
  if(key==='gamma-parallel')Object.assign(base,{A2:[0,0,2*h],B2:[l,0,2*h],C2:[l,w,2*h],D2:[0,w,2*h]});
  const rotate=p=>c.orientation==='xy'?p.slice():c.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],points=Object.fromEntries(Object.entries(base).map(([k,p])=>[k,rotate(p)]));
  const face=(name,names,patch)=>({name,definedBy:names,math:G.plane(...names.map(n=>points[n])),patch:patch.map(n=>points[n])});
  const alpha=face('α',['A','B','D'],['A','B','C','D']);let beta;
  if(key==='missing-parallel')beta=face('β',['A1','B1','D2'],['A1','B1','C2','D2']);
  else if(['cross-lines','same-lines'].includes(key))beta=face('β',['A','B','A1'],['A','B','B1','A1']);
  else if(key==='same-planes')beta=face('β',['D','B','A'],['D','C','B','A']);
  else beta=face('β',['A1','B1','D1'],['A1','B1','C1','D1']);
  let gamma;
  if(['inclined','same-lines'].includes(key))gamma=face('γ',['A','B','D1'],['A','B','C1','D1']);
  else if(key==='middle')gamma=face('γ',['I','J','I1'],['I','J','J1','I1']);
  else if(key==='cross-lines')gamma=face('γ',['A','D','A1'],['A','D','D1','A1']);
  else if(key==='gamma-parallel')gamma=face('γ',['A2','B2','D2'],['A2','B2','C2','D2']);
  else if(key==='gamma-alpha')gamma=face('γ',['A','B','D'],['A','B','C','D']);
  else if(key==='gamma-beta')gamma=face('γ',['A1','B1','D1'],['A1','B1','C1','D1']);
  else gamma=face('γ',['A','B','A1'],['A','B','B1','A1']);
  const pairs={alphaBeta:G.planeRelation(alpha.math,beta.math),alphaGamma:G.planeRelation(alpha.math,gamma.math),betaGamma:G.planeRelation(beta.math,gamma.math)};
  function cut(name,pair){if(!pair.intersection)return null;const {a:p,d}=pair.intersection,sign=Math.sign(d.find(v=>v!==0)),unit=d.map(v=>sign*v/Math.max(...d.map(Math.abs))),axis=unit.findIndex(v=>Math.abs(v)===1),values=Object.values(points).map(v=>v[axis]),span=Math.max(...values)-Math.min(...values);return {name,p:p.slice(),q:p.map((v,i)=>v+unit[i]*span),math:pair.intersection};}
  const a=cut('a',pairs.alphaGamma),b=cut('b',pairs.betaGamma),conditions={parallel:pairs.alphaBeta.relation==='parallel',cutAlpha:!!a,cutBeta:!!b},canApply=Object.values(conditions).every(Boolean),relation=a&&b?G.lineRelation(a.math,b.math):'undefined';
  const explanations={standard:'三个前提成立，两条截线同在γ内且无公共点。',inclined:'γ是斜截面，a、b仍分别来自真实截交；性质不要求γ垂直于α、β。',middle:'γ穿过长方体内部；I、J、I1、J1是新增的截面点，截线不是随意选的棱。','missing-parallel':'α、β虽在显示片内不接触，延伸后在未换轴坐标y=−H、z=0处相交。此例截线仍平行，缺少充分条件不等于结论必假；它不是原性质的反例。','cross-lines':'α、β不平行，两条截线在A相交。','same-lines':'γ经过α、β的公共直线AB，两条截线重合；重合与严格平行不同。','same-planes':'α、β是同一无限平面，不满足严格平行；两条截线也重合。','gamma-parallel':'γ与α、β都平行，两次截交均无公共点，不能生成a或b。','gamma-alpha':'γ∩α是整个平面，γ∩β为空，不能把面片的边当作唯一截线。','gamma-beta':'γ∩β是整个平面，γ∩α为空，不能把面片的边当作唯一截线。'};
  return {config:c,signature:'sections:'+JSON.stringify(c),points,alpha,beta,gamma,a,b,pairs,conditions,canApply,relation,explanation:explanations[key]};
 }
 function judge(scene,raw={}){const keys=['parallel','cutAlpha','cutBeta','canApply'],parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);return {valid,parts,passed:valid&&Object.values(parts).every(Boolean)};}
 return Object.freeze({cases,orientations,conditionLabels,relations,reasons,steps,config,build,judge,...P.create({conditionLabels,steps,reasons})});
});
