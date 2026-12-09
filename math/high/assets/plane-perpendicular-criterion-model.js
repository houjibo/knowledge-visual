(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'),require('./spatial-perpendicular-model.js'));
  else root.KVPlanePerpendicularCriterion=factory(root.KVSpaceIncidence,root.KVSpatialPerpendicular);
})(typeof globalThis!=='undefined'?globalThis:this,function(G,N){
  'use strict';
  if(!G||!N)return null;
  const cases=[['standard','α包含β的垂线'],['middle','过棱内部点的垂线'],['reverse','同一垂线反向命名'],['tilted','斜面与斜垂线'],['outside-true','a不在α内，两面仍垂直'],['outside-false','a不在α内，两面平行'],['not-perp-true','a落在β内，两面仍垂直'],['not-perp-false','a不垂β，两面斜交'],['parallel-line','a平行β，两面垂直'],['oblique-line','a斜交β，a/m直角不是平面角'],['parallel-planes','两面平行，没有唯一棱'],['coincident-planes','两面重合，没有唯一棱'],['bad-a','重复端点不定义a'],['bad-alpha','共线三点不定义α'],['bad-beta','共线三点不定义β'],['neither-true','两前提都缺，两面仍垂直'],['neither-false','两前提都缺，两面平行']];
  const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
  const conditionLabels={aContained:'a有定义且整条在有效平面α内',aPerpBeta:'a有定义且垂直有效平面β'};
  const relations={perpendicular:'α与β垂直',intersect:'α与β相交但不垂直',parallel:'α与β平行',coincident:'α与β重合',undefined:'至少一个平面未定义，面面关系未定义'};
  const ruleChoices={contained:[['in','整条a在α内'],['point','α只经过a与β的交点即可'],['any','a与α位置任意']],perpendicular:[['plane','a垂直整个β'],['one','a只垂直β内一条线即可'],['intersect','a与β相交即可']],conclusion:[['perpendicular','α与β垂直'],['parallel','α与β平行'],['coincident','α与β重合']]};
  const ruleText='设α、β为有效平面，a为有效直线。若整条a在α内且a垂直β，则α与β垂直。只过交点不算包含整条垂线；只垂直β内一条线不等于垂直β。缺充分前提仍须另核实际两面关系。';
  const reasons={different:'a在α内，a⊥β使a不在β内，所以α≠β',foot:'线面垂直定义给出唯一垂足O，a在α内又使O在α内',planeFact:'不同平面有公共点O，由基本事实得到过O的唯一公共直线',construction:'在平面β内，过棱上O作棱c的垂线m',definitionC:'c在β内，a⊥β的定义给出a⊥c',definitionM:'m在β内，a⊥β的定义给出a⊥m',dihedral:'a、m同过棱上O，各在α、β内并都垂c，按平面角定义且a⊥m得90°',definition:'存在直二面角，按面面垂直定义得α⊥β',target:'先用待证的α⊥β',reverse:'倒用已获面面垂直性质F4',picture:'屏幕投影上看起来是直角',coordinates:'只核有限坐标就当作一般证明',oneLine:'a垂直β内一条线就足够',pointOnly:'α只经过一个交点就算包含a',angleOnly:'a/m夹角是90°就自动是二面角的平面角'};
  const steps={different:{text:'α、β是两个不同的平面。',reason:'different',needs:[]},foot:{text:'a与β交于唯一垂足O，且O也在α内。',reason:'foot',needs:[]},intersection:{text:'两面交于过O的唯一公共直线c。',reason:'planeFact',needs:['different','foot']},construct:{text:'在β内过O作m⊥c。',reason:'construction',needs:['intersection']},aPerpC:{text:'由a⊥β与c在β内，得a⊥c。',reason:'definitionC',needs:['intersection']},aPerpM:{text:'由a⊥β与m在β内，得a⊥m。',reason:'definitionM',needs:['construct']},dihedral:{text:'a、m构成二面角的平面角，且此平面角为90°。',reason:'dihedral',needs:['construct','aPerpC','aPerpM']},finish:{text:'由直二面角定义，得α⊥β。',reason:'definition',needs:['dihedral']}};
  function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
  const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zero=v=>v.every(x=>x===0);
  const canonical=d=>{const sign=Math.sign(d.find(x=>x!==0));return d.map(x=>sign*x/Math.max(...d.map(Math.abs)));};
  function config(raw={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('请选择有限构型参数。');
    const c={caseKey:raw.caseKey===undefined?'standard':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};
    if(!cases.some(([k])=>k===c.caseKey)||!orientations.some(([k])=>k===c.orientation))throw new RangeError('请选择支持的实例和构型。');
    for(const[k,v]of Object.entries({l:4,w:3,h:2})){const n=raw[k]===undefined?v:raw[k];if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本片尺寸取2至4的整数。');c[k]=n;}return c;
  }
  function build(raw={}){
    const cfg=config(raw),{l,w,h}=cfg,k=cfg.caseKey;
    const base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
    if(k==='middle')Object.assign(base,{U:[l/2,0,0],V:[l/2,0,h]});
    if(k==='tilted')Object.assign(base,{E:[l,l,0],F:[l,l,h],T:[-h,-h,h],J:[l,0,l],K:[0,w,w],L:[l,w,l+w]});
    if(['bad-alpha','bad-beta'].includes(k))base.M=[l/2,0,0];
    const rotate=p=>cfg.orientation==='xy'?p.slice():cfg.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],points=Object.fromEntries(Object.entries(base).map(([n,p])=>[n,rotate(p)]));
    let an=['A','B','A1'],bn=['A','B','D'],ap=['A','B','B1','A1'],bp=['A','B','C','D'],ends=['A','A1'];
    if(k==='middle')ends=['U','V'];
    if(k==='reverse')ends=['A1','A'];
    if(k==='tilted'){an=['A','E','A1'];ap=['A','E','F','A1'];bn=['A','J','K'];bp=['A','J','L','K'];ends=['A','T'];}
    if(k==='outside-true')ends=['D','D1'];
    if(['outside-false','parallel-planes','neither-false'].includes(k)){an=['A1','B1','D1'];ap=['A1','B1','C1','D1'];}
    if(k==='not-perp-true'||k==='neither-false')ends=['A','B'];
    if(k==='not-perp-false'){an=['A','B','C1'];ap=['A','B','C1','D1'];ends=['A','D1'];}
    if(['parallel-line','parallel-planes'].includes(k))ends=['A1','B1'];
    if(k==='oblique-line')ends=['A','B1'];
    if(k==='coincident-planes'){an=['A','B','D'];ap=['A','B','C','D'];ends=['A','B'];}
    if(k==='bad-a')ends=['A','A'];
    if(k==='bad-alpha')an=['A','M','B'];
    if(k==='bad-beta')bn=['A','M','B'];
    if(k==='neither-true')ends=['D','C'];
    const face=(name,names,patch)=>{const math=G.plane(...names.map(n=>points[n]));return math?{name,definedBy:names,math,patch:patch.map(n=>points[n])}:null;};
    const alpha=face('α',an,ap),beta=face('β',bn,bp),am=G.line(...ends.map(n=>points[n])),a=am?{name:'a',definedBy:ends,p:points[ends[0]],q:points[ends[1]],math:am}:null;
    const aBeta=G.linePlane(a?.math,beta?.math),conditions={aContained:G.linePlane(a?.math,alpha?.math).relation==='contained',aPerpBeta:N.perpendicularToPlane(a?.math,beta?.math)};
    const cut=G.planeRelation(alpha?.math,beta?.math),relation=cut.relation==='intersect'?(dot(alpha.math.n,beta.math.n)===0?'perpendicular':'intersect'):cut.relation;
    let c=null,O=null,m=null;
    if(cut.relation==='intersect'){
      const common=Object.values(points).filter(p=>G.onPlane(p,alpha.math)&&G.onPlane(p,beta.math)),p=common[0],q=p&&common.find(q=>G.line(p,q));
      if(q)c={name:'c',p,q,math:G.line(p,q)};
      else{const math=cut.intersection,d=canonical(math.d);c={name:'c',p:math.a.slice(),q:math.a.map((v,i)=>v+Math.max(l,w,h)*d[i]),math};}
    }
    if(aBeta.relation==='intersect')O=Object.values(points).find(p=>G.onLine(p,a.math)&&G.onPlane(p,beta.math))?.slice()||aBeta.intersection.slice();
    if(O&&c&&G.onLine(O,c.math)){
      const d=canonical(cross(beta.math.n,c.math.d)),q=O.map((v,i)=>v+Math.max(l,w,h)*d[i]);m={name:'m',p:O.slice(),q,math:{a:O.slice(),d:sub(q,O)}};
    }
    const validFrame=!!(m&&conditions.aContained&&N.perpendicularLines(a?.math,c.math));
    const pointKind=!O?'none':conditions.aPerpBeta?'foot':'obliqueIntersection';
    const OOnAlpha=!O?'noUniquePoint':!alpha?'undefined':G.onPlane(O,alpha.math)?'on':'outside';
    const explanations={standard:'α包含β的垂线a，全部前提满足。',middle:'垂足U在棱内部，a不必取长方体棱。',reverse:'A1A与AA1为同一无限直线；反向命名不改变垂直关系。',tilted:'α与β都是斜面，a为斜垂线，仍满足判定；屏幕投影不保持空间直角。','outside-true':'a垂直β，但不在α内；垂足D不在α或棱c上，不作本证明的m。本例两面仍垂直，缺前提不等于结论必假。','outside-false':'α只经过a上的A1，不包含整条a。a虽垂直β，两面却平行。','not-perp-true':'a是β内的棱c，不垂直β；a与β没有唯一交点。本例两面仍垂直，不能按当前a直接套用。','not-perp-false':'a在α内并垂棱c，实际O是斜交点而非垂足；a/m构成有效但非直角的平面角，两面不垂直。','parallel-line':'a在α内且平行β，没有实际a/β交点O；两面本身仍垂直。','oblique-line':'a斜交β且不垂棱c。a/m虽成90°，却不构成二面角的平面角；两面实际仍垂直，不能用这个错误的平面角解释。','parallel-planes':'两平面平行，无唯一交线c；本任务不把未定义二面角写成0°。','coincident-planes':'两名表示同一平面，没有唯一交线c，不构造本任务的二面角。','bad-a':'重复端点不定义a，不产生交点或给它指定角度；两平面仍有效且垂直。','bad-alpha':'共线A、M、B不定义α；a与β仍有实际垂足O，但不能判未定义的面面关系。','bad-beta':'共线A、M、B不定义β，不指定a/β交点、垂足或面面关系。','neither-true':'a不在α内且落在β内，两个充分前提都缺；两面实际仍垂直。','neither-false':'a不在α内且落在β内，两个充分前提都缺；两面实际平行。'};
    return freeze({config:cfg,signature:'plane-perpendicular-criterion:'+JSON.stringify(cfg),points,selection:{a:ends,alpha:an,beta:bn},alpha,beta,a,c,O,m,aBeta:aBeta.relation,pointKind,OOnAlpha,intersectionRelation:cut.relation,conditions,canApply:Object.values(conditions).every(Boolean),relation,validFrame,explanation:explanations[k]});
  }
  function observation(scene,flip='none'){
    if(!['none','beta'].includes(flip))throw new RangeError('请选择支持的射线方向。');
    if(!scene.m||!scene.a)return null;
    const unit=d=>d.map(x=>x/Math.hypot(...d)),first=unit(scene.a.math.d),second=unit(scene.m.math.d).map(v=>flip==='beta'?-v:v);
    const angle=Math.atan2(Math.hypot(...cross(first,second)),dot(first,second))*180/Math.PI;
    return freeze({anchor:scene.O.slice(),first,second,angle,validFrame:scene.validFrame,dihedralAngle:scene.validFrame?angle:null,flip});
  }
  function judge(scene,raw={}){
    if(!raw||typeof raw!=='object')raw={};const keys=[...Object.keys(conditionLabels),'canApply'];
    const parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;
    const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  function judgeRule(raw={}){
    if(!raw||typeof raw!=='object')raw={};const correct={contained:'in',perpendicular:'plane',conclusion:'perpendicular'},parts=Object.fromEntries(Object.entries(correct).map(([k,v])=>[k,raw[k]===v]));
    const valid=Object.keys(correct).every(k=>ruleChoices[k].some(([v])=>v===raw[k]));return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  const signature=scene=>scene.signature+'|two-premises-and-rule';
  const eligible=(scene,answers,rule)=>scene.canApply&&judge(scene,answers).passed&&judgeRule(rule).passed;
  function start(scene,answers,rule){return eligible(scene,answers,rule)?freeze({signature:signature(scene),accepted:[],complete:false}):null;}
  function validState(scene,state){
    if(!state||state.signature!==signature(scene)||!Array.isArray(state.accepted))return false;
    const seen=new Set();
    for(const row of state.accepted){
      if(!row||!Object.hasOwn(steps,row.key)||seen.has(row.key)||row.reason!==steps[row.key].reason||!steps[row.key].needs.every(k=>seen.has(k)))return false;
      seen.add(row.key);
    }
    return state.complete===(seen.size===Object.keys(steps).length);
  }
  const copy=state=>({signature:state.signature,accepted:state.accepted.map(row=>({key:row.key,reason:row.reason})),complete:state.complete});
  function submit(scene,answers,rule,state,key,reason){
    if(!eligible(scene,answers,rule))return freeze({passed:false,type:'premises',state:null,message:'先主动核本例与一般陈述；当前例子须满足两项前提才可建立本链。'});
    if(!validState(scene,state))return freeze({passed:false,type:'stale',state:start(scene,answers,rule),message:'几何对象或证明记录已改变，旧证明失效。'});
    const reject=(type,message)=>freeze({passed:false,type,state:copy(state),message});
    if(!Object.hasOwn(steps,key)||!Object.hasOwn(reasons,reason))return reject('input','请选择论断和依据。');
    if(state.accepted.some(row=>row.key===key))return reject('duplicate','此论断已记录。');
    const step=steps[key];
    if(reason!==step.reason)return reject('reason',['target','reverse'].includes(reason)?'不能先用待证结论或倒用F4性质形成循环。':['coordinates','picture'].includes(reason)?'有限坐标和屏幕直角不能代替一般证明。':reason==='angleOnly'?'必须同过棱上点、各在相应面内且均垂棱；a/m直角未必是二面角的平面角。':reason==='pointOnly'?'α须包含整条垂线，不能只过一个交点。':reason==='oneLine'?'只垂直β内一条线不等于垂直β。':'此依据不能推出所选论断。');
    const missing=step.needs.filter(k=>!state.accepted.some(row=>row.key===k));
    if(missing.length)return reject('dependency','先建立：'+missing.map(k=>steps[k].text).join('；'));
    const accepted=copy(state).accepted.concat({key,reason}),complete=accepted.length===Object.keys(steps).length;
    return freeze({passed:true,type:'accepted',state:{signature:signature(scene),accepted,complete},message:complete?'八步一般定义证明链已组织完整；有限图形只核实例，本任务不记录主题完成。':'论断与依据已记录。'});
  }
  function undo(scene,answers,rule,state,key){
    if(!eligible(scene,answers,rule))return null;
    if(!validState(scene,state))return start(scene,answers,rule);
    const removed=new Set([key]);let changed=true;
    while(changed){changed=false;for(const [id,s]of Object.entries(steps))if(!removed.has(id)&&s.needs.some(k=>removed.has(k))){removed.add(id);changed=true;}}
    const accepted=copy(state).accepted.filter(row=>!removed.has(row.key));
    return freeze({signature:signature(scene),accepted,complete:accepted.length===Object.keys(steps).length});
  }
  return freeze({cases,orientations,conditionLabels,relations,ruleChoices,ruleText,reasons,steps,config,build,observation,judge,judgeRule,start,submit,undo,validState});
});
