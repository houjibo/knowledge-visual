(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'));
  else root.KVParallelCriterion=factory(root.KVSpaceIncidence);
})(typeof globalThis!=='undefined'?globalThis:this,function(G){
  'use strict';
  if(!G)return null;
  const cases=[['standard','底面与上方平行线'],['middle','面片内部的参考线'],['tilted','斜平面ADE'],['contained','a整条在α内'],['outside-b-true','b不在α内，结论仍真'],['outside-b-false','b不在α内，结论为假'],['direction-false','a、b不平行，a穿过α'],['direction-true','a、b不平行，a仍平行α'],['coincident','a、b重合'],['bad-a','重复端点不能定义a'],['bad-b','重复端点不能定义b'],['bad-plane','共线三点不能定义α']];
  const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
  const conditionLabels={outside:'a有定义，α有定义，且a并非整条在α内',contained:'b有定义且整条在α内',parallel:'a、b是两条不同的平行直线'};
  const relations={parallel:'a平行于α',contained:'a整条在α内',intersect:'a与α相交于唯一一点',undefined:'a或α未定义，关系未定义'};
  const ruleChoices={outside:[['notContained','a并非整条在α内'],['disjoint','先假定a与α无公共点'],['any','a与α的位置任意']],contained:[['in','b整条在α内'],['onePoint','b只要有一个点在α内'],['any','b的位置任意']],pair:[['parallel','a、b是不同的平行直线'],['coincident','a、b重合即可'],['disjoint','a、b不相交即可']],conclusion:[['parallel','a平行于α'],['contained','a整条在α内'],['intersect','a与α相交']]};
  const ruleText='设a、b为有效直线，α为有效平面。若a并非整条在α内，b整条在α内，且a、b为不同的平行直线，则a∥α。线面平行指无公共点；这里不预先假定待证的不相交。';
  const reasons={twoParallel:'两条不同的平行直线确定唯一平面',outside:'a在β内而不整条在α内，故β与α不同',sharedLine:'b属于两个不同平面，由平面交线的基本事实得唯一交线',assumption:'反证法：暂设待证的不相交结论不成立',membership:'P在a从而在β，又在α，所以在两面交线b上',parallelDefinition:'不同平行直线没有公共点',linePlaneDefinition:'已知a不整条在α内，再由反证排除相交，使用线面平行定义',picture:'投影上看起来不相交即可',target:'先使用待证的a∥α',reverse:'把线面平行性质的结论倒过来使用',coordinates:'只核当前有限坐标就当作一般证明'};
  const steps={coplanar:{text:'a、b确定唯一β，且都在β内。',reason:'twoParallel',needs:[]},different:{text:'β与α是两个不同的平面。',reason:'outside',needs:['coplanar']},intersection:{text:'α与β的唯一公共直线是b。',reason:'sharedLine',needs:['coplanar','different']},assume:{text:'暂设a与α有公共点P（逻辑假设）。',reason:'assumption',needs:[]},commonpoint:{text:'P既在α又在β，故P也在b上。',reason:'membership',needs:['intersection','assume']},contradiction:{text:'P在a与b上，与a∥b矛盾，排除这个假设。',reason:'parallelDefinition',needs:['commonpoint']},finish:{text:'a不整条在α内且不与α相交，因此a∥α。',reason:'linePlaneDefinition',needs:['contradiction']}};
  function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}return value;}
  const sub=(p,q)=>p.map((v,i)=>v-q[i]);
  function config(raw={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('请选择有限构型参数。');
    const c={caseKey:raw.caseKey===undefined?'standard':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};
    if(!cases.some(([k])=>k===c.caseKey)||!orientations.some(([k])=>k===c.orientation))throw new RangeError('请选择支持的实例和构型。');
    for(const [k,v]of Object.entries({l:4,w:3,h:2})){const n=raw[k]===undefined?v:raw[k];if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本片尺寸取2至4的整数。');c[k]=n;}
    return c;
  }
  function build(raw={}){
    const c=config(raw),{l,w,h}=c,k=c.caseKey;
    const base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
    if(k==='middle')Object.assign(base,{I:[l/2,w/2,0],J:[l,w/2,0],I1:[l/2,w/2,h],J1:[l,w/2,h]});
    if(k==='tilted')Object.assign(base,{E:[l/2,0,l],F:[l/2,w,l]});
    if(k==='bad-plane')base.M=[l/2,0,0];
    const rotate=p=>c.orientation==='xy'?p.slice():c.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]],points=Object.fromEntries(Object.entries(base).map(([n,p])=>[n,rotate(p)]));
    let ae=['A1','B1'],be=['A','B'],face=['A','B','D'],patch=['A','B','C','D'];
    if(k==='middle'){ae=['I1','J1'];be=['I','J'];}
    if(k==='tilted'){ae=['A1','D1'];be=['A','D'];face=['A','D','E'];patch=['A','E','F','D'];}
    if(k==='contained')ae=['D','C'];
    if(k==='outside-b-true')be=['D1','C1'];
    if(k==='outside-b-false'){ae=['A','A1'];be=['B','B1'];}
    if(k==='direction-false')ae=['A','A1'];
    if(k==='direction-true')be=['A','D'];
    if(k==='coincident'){ae=['A','B'];be=['B','A'];}
    if(k==='bad-a')ae=['A','A'];
    if(k==='bad-b')be=['A','A'];
    if(k==='bad-plane')face=['A','M','B'];
    const line=(name,ends)=>{const p=points[ends[0]],q=points[ends[1]],math=G.line(p,q);return math?{name,definedBy:ends,p,q,math}:null;};
    const a=line('a',ae),b=line('b',be),alphaMath=G.plane(...face.map(n=>points[n])),alpha=alphaMath?{name:'α',definedBy:face,math:alphaMath,patch:patch.map(n=>points[n])}:null;
    const pair=G.lineRelation(a?.math,b?.math),actual=G.linePlane(a?.math,alpha?.math),conditions={outside:!!a&&!!alpha&&actual.relation!=='contained',contained:G.linePlane(b?.math,alpha?.math).relation==='contained',parallel:pair==='parallel'};
    let beta=null;
    if(pair==='parallel'){
      const offset=sub(b.p,a.p);
      beta={name:'β',math:G.plane(a.p,a.q,b.p),patch:[a.p,a.q,a.q.map((v,i)=>v+offset[i]),b.p]};
    }
    const planes=G.planeRelation(alpha?.math,beta?.math);let intersection=null;
    // Containment uses the original half-integer points, before any division in the intersection formula.
    const intersectionIsB=planes.relation==='intersect'&&G.linePlane(b?.math,alpha?.math).relation==='contained'&&G.linePlane(b?.math,beta?.math).relation==='contained';
    if(planes.intersection){
      if(intersectionIsB)intersection={name:'实际交线 c=b',math:b.math,p:b.p,q:b.q};
      else{const math=planes.intersection,d=math.d.map(v=>v/Math.max(...math.d.map(Math.abs))),p=math.a;intersection={name:'实际交线 c',math,p,q:p.map((v,i)=>v+Math.max(l,w,h)*d[i])};}
    }
    const explanations={standard:'参考线AB在α内，a不整条在α内且与AB平行。',middle:'IJ在面片内部，参考线不必是长方体棱。',tilted:'α是z=2x的斜平面（换轴时坐标相应循环）；判定不依赖屏幕方向。',contained:'a、b平行且都在α内；不满足a不包含于α。β与α重合，公共部分是整面。','outside-b-true':'b在另一个平行面内；这组前提不够，但a实际仍平行α。','outside-b-false':'a、b两条竖线虽平行，b却不在α内；a实际穿过α。β与α的交线是AB，不是b。','direction-false':'a、b不平行，a实际穿过α。','direction-true':'a、b不平行；a实际仍平行α。缺充分前提不表示结论必假。',coincident:'AB与BA是同一条直线，重合不算两条不同的平行线，也不能据此构造唯一β。','bad-a':'重复端点不能定义a；不画a、不指定a与α的关系。','bad-b':'重复端点不能定义b；不画b。a本身仍有定义且平行α。','bad-plane':'A、M、B共线，不能定义唯一α；不画伪造平面，不指定线面关系。'};
    return freeze({config:c,signature:'parallel-criterion:'+JSON.stringify(c),points,selection:{a:ae,b:be,alpha:face},a,b,alpha,beta,pair,planes:beta?planes.relation:'notConstructed',intersection,intersectionIsB,conditions,canApply:Object.values(conditions).every(Boolean),relation:actual.relation,X:actual.intersection,explanation:explanations[k]});
  }
  function judge(scene,raw={}){
    if(!raw||typeof raw!=='object')raw={};
    const keys=[...Object.keys(conditionLabels),'canApply'],parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));
    parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;
    const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);
    return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  function judgeRule(raw={}){
    if(!raw||typeof raw!=='object')raw={};
    const correct={outside:'notContained',contained:'in',pair:'parallel',conclusion:'parallel'},parts=Object.fromEntries(Object.entries(correct).map(([k,v])=>[k,raw[k]===v])),valid=Object.keys(correct).every(k=>ruleChoices[k].some(([v])=>v===raw[k]));
    return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  const signature=(scene)=>scene.signature+'|three-premises-and-rule';
  const eligible=(scene,answers,rule)=>scene.canApply&&judge(scene,answers).passed&&judgeRule(rule).passed;
  function start(scene,answers,rule){return eligible(scene,answers,rule)?freeze({signature:signature(scene),accepted:[],complete:false}):null;}
  function validState(scene,state){
    if(!state||state.signature!==signature(scene)||!Array.isArray(state.accepted))return false;
    const seen=new Set();for(const row of state.accepted){if(!row||!Object.hasOwn(steps,row.key)||seen.has(row.key)||row.reason!==steps[row.key].reason||!steps[row.key].needs.every(k=>seen.has(k)))return false;seen.add(row.key);}
    return state.complete===(seen.size===Object.keys(steps).length);
  }
  const copy=state=>({signature:state.signature,accepted:state.accepted.map(row=>({key:row.key,reason:row.reason})),complete:state.complete});
  function submit(scene,answers,rule,state,key,reason){
    if(!eligible(scene,answers,rule))return freeze({passed:false,type:'premises',state:null,message:'先主动核对本例与一般陈述；当前例子须满足三项前提才可建立此证明。'});
    if(!validState(scene,state))return freeze({passed:false,type:'stale',state:start(scene,answers,rule),message:'几何对象或证明记录已改变，旧证明失效。'});
    const result=(type,message)=>freeze({passed:false,type,state:copy(state),message});
    if(!Object.hasOwn(steps,key)||!Object.hasOwn(reasons,reason))return result('input','请选择论断和依据。');
    if(state.accepted.some(row=>row.key===key))return result('duplicate','此论断已记录。');
    const step=steps[key];
    if(reason!==step.reason)return result('reason',['target','reverse'].includes(reason)?'不能用待证结论或倒用性质形成循环。':reason==='coordinates'||reason==='picture'?'有限坐标和屏幕投影不能代替一般证明。':'所选依据不能推出这条论断。');
    const missing=step.needs.filter(k=>!state.accepted.some(row=>row.key===k));
    if(missing.length)return result('dependency','先建立：'+missing.map(k=>steps[k].text).join('；'));
    const accepted=copy(state).accepted.concat({key,reason}),complete=accepted.length===Object.keys(steps).length;
    return freeze({passed:true,type:'accepted',state:{signature:signature(scene),accepted,complete},message:complete?'一般反证链已组织完整；假设P已由矛盾排除，不是图中真实点。本任务不记录主题完成。':'论断与依据已记录。'});
  }
  function undo(scene,answers,rule,state,key){
    if(!eligible(scene,answers,rule))return null;
    if(!validState(scene,state))return start(scene,answers,rule);
    const removed=new Set([key]);let changed=true;
    while(changed){changed=false;for(const [id,s]of Object.entries(steps))if(!removed.has(id)&&s.needs.some(k=>removed.has(k))){removed.add(id);changed=true;}}
    const accepted=copy(state).accepted.filter(row=>!removed.has(row.key));return freeze({signature:signature(scene),accepted,complete:accepted.length===Object.keys(steps).length});
  }
  return freeze({cases,orientations,conditionLabels,relations,ruleChoices,ruleText,reasons,steps,config,build,judge,judgeRule,start,submit,undo,validState});
});
