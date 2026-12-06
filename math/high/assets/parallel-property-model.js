(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'),require('./spatial-proof-model.js'));else root.KVParallelProperty=factory(root.KVSpaceIncidence,root.KVSpatialProof);})(typeof globalThis!=='undefined'?globalThis:this,function(G,P){
 'use strict';if(!G||!P)return null;
 const cases=[['valid','标准合法实例'],['inclined-valid','斜截面中的合法实例'],['same-line','a落在α内且与b重合'],['cross','a穿过α'],['outside-parallel','a不在β内，但仍与b平行'],['outside-skew','a不在β内且与b异面'],['outside-cross','a穿出β并与b相交'],['parallel-planes','α、β平行，无交线'],['coincident-planes','α、β重合，无唯一交线'],['inclined-outside','斜截面：缺包含但仍平行']];
 const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
 const conditionLabels={parallel:'a与α无公共点',contained:'整条a在β内',intersection:'α、β相交于唯一公共直线b'};
 const relations={parallel:'平行',intersect:'相交',skew:'异面',coincident:'重合',undefined:'没有唯一交线b，关系未定义'};
 const reasons={planeDefinition:'已知a∥α及线面平行的定义',containment:'已知a⊂β，且交线b属于β',contradiction:'若P∈a∩b，利用b⊂α与a∩α为空反证',lineDefinition:'同一平面内不同且无公共点的两线平行',picture:'只凭投影上看起来不相交',target:'直接使用待证的a∥b',reverse:'由a∥b反推a∥α',spatialNonintersection:'空间两线只要不相交就平行'};
 const steps={
  separate:{text:'a与α没有公共点。',reason:'planeDefinition',needs:[]},
  coplanar:{text:'a、b同在平面β内。',reason:'containment',needs:[]},
  disjoint:{text:'假设a、b有公共点会产生矛盾，故两线无公共点且不重合。',reason:'contradiction',needs:['separate']},
  parallel:{text:'由共面和无公共点得到a∥b。',reason:'lineDefinition',needs:['coplanar','disjoint']}
 };
 function config(raw={}){const result={caseKey:raw.caseKey===undefined?'valid':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};if(!cases.some(([k])=>k===result.caseKey)||!orientations.some(([k])=>k===result.orientation))throw new RangeError('请选择支持的实例与构型。');for(const [key,value]of Object.entries({l:4,w:3,h:2})){const n=raw[key]===undefined?value:raw[key];if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本任务尺寸取2至4的整数。');result[key]=n;}return result;}
 function build(raw={}){
  const c=config(raw),{l,w,h}=c,key=c.caseKey,base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
  const rotate=p=>c.orientation==='xy'?p.slice():c.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],points=Object.fromEntries(Object.entries(base).map(([k,p])=>[k,rotate(p)]));
  const face=(name,names,patch)=>({name,definedBy:names,math:G.plane(...names.map(n=>points[n])),patch:patch.map(n=>points[n])});
  const alpha=face('α',['A','B','D'],['A','B','C','D']);let beta;
  if(key.startsWith('inclined'))beta=face('β',['A','B','D1'],['A','B','C1','D1']);
  else if(key==='parallel-planes')beta=face('β',['A1','B1','D1'],['A1','B1','C1','D1']);
  else if(key==='coincident-planes')beta=face('β',['D','B','A'],['D','C','B','A']);
  else beta=face('β',['A','B','A1'],['A','B','B1','A1']);
  const ends=key==='same-line'||key==='coincident-planes'?['A','B']:key==='cross'?['A1','B']:key==='outside-parallel'||key==='inclined-valid'?['D1','C1']:key==='outside-skew'?['A1','D1']:key==='outside-cross'?['A','D1']:['A1','B1'];
  const a={name:'a',definedBy:ends,p:points[ends[0]],q:points[ends[1]],math:G.line(points[ends[0]],points[ends[1]])};
  const pair=G.planeRelation(alpha.math,beta.math);let b=null;if(pair.intersection){const {a:p,d}=pair.intersection,unit=d.map(v=>v/Math.max(...d.map(Math.abs))),q=p.map((v,i)=>v+unit[i]*l);b={name:'b',p,q,math:pair.intersection};}
  const conditions={parallel:G.linePlane(a.math,alpha.math).relation==='parallel',contained:G.linePlane(a.math,beta.math).relation==='contained',intersection:pair.relation==='intersect'};
  const canApply=Object.values(conditions).every(Boolean),relation=b?G.lineRelation(a.math,b.math):'undefined';
  const explanations={valid:'a、b同在β内，a又与α没有公共点，符合性质前提。','inclined-valid':'β是斜截面而非长方体的侧面；前提仍成立，结论不依赖图中某一条水平轴。','same-line':'a在α内，不满足线面平行的前提；此例a与b重合，不能把重合当平行。',cross:'a与α有公共点，线面平行前提不满足；此例a与b实际相交。','outside-parallel':'a不在所选β内，不能按当前前提直接套用；但此例a与b仍平行，缺充分条件不等于结论必假。','outside-skew':'a与α没有公共点，却不在β内；此例a、b异面，说明空间不相交不能单独推出平行。','outside-cross':'a既不平行α，也不在β内；它与b在A相交。','parallel-planes':'α、β平行，没有公共交线，不能指定b或判断a∥b。','coincident-planes':'α、β重合，有无穷多条公共直线，不能指定唯一的b。','inclined-outside':'a虽平行α且实际平行b，却不在当前斜截面β内，不能直接套用所列前提。'};
  return {config:c,signature:JSON.stringify(c),points,alpha,beta,a,b,conditions,canApply,relation,explanation:explanations[key]};
 }
 function judge(scene,raw={}){const keys=['parallel','contained','intersection','canApply'],parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);return {valid,parts,passed:valid&&Object.values(parts).every(Boolean)};}
 return Object.freeze({cases,orientations,conditionLabels,relations,reasons,steps,config,build,judge,...P.create({conditionLabels,steps,reasons})});
});
