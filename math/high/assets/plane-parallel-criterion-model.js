(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./space-incidence-model.js'));
  else root.KVPlaneParallelCriterion=factory(root.KVSpaceIncidence);
})(typeof globalThis!=='undefined'?globalThis:this,function(G){
  'use strict';
  if(!G)return null;
  const cases=[
    ['standard','上下两面与相交参考线'],['middle','面片内部的相交参考线'],['tilted','两个平移的斜面'],
    ['parallel-true','参考线平行，面面关系仍平行'],['parallel-false','参考线平行，两面实际相交'],
    ['outside-a','a不在α内，两面相交'],['outside-b','b不在α内，两面相交'],
    ['outside-both','参考线都不在α内，两面仍平行'],['one-parallel','只有a平行β'],
    ['coincident-lines','参考线重合'],['bad-a','重复端点不能定义a'],['bad-b','重复端点不能定义b'],
    ['bad-alpha','共线三点不能定义α'],['bad-beta','共线三点不能定义β'],['coincident-planes','两个命名表示同一平面']
  ];
  const orientations=[['xy','构型一'],['yz','构型二'],['zx','构型三']];
  const conditionLabels={
    aContained:'a有定义且整条在有效平面α内',bContained:'b有定义且整条在同一个α内',
    intersection:'a、b有唯一交点（不同且相交）',aParallel:'a与有效平面β无公共点',bParallel:'b与同一个β无公共点'
  };
  const relations={parallel:'α与β平行',intersect:'α与β相交于唯一公共直线',coincident:'α与β重合，公共部分是整面',undefined:'至少一个平面未定义，面面关系未定义'};
  const ruleChoices={
    contained:[['both','a、b都在同一个α内'],['one','只有一条在α内即可'],['any','参考线位置任意']],
    pair:[['intersect','a、b不同且相交于唯一一点'],['parallel','a、b平行即可'],['distinct','a、b不同即可'],['coincident','a、b重合即可']],
    parallel:[['both','a、b各自平行同一个β'],['one','只需一条平行β'],['eachOther','只需a与b互相平行']],
    conclusion:[['parallel','α与β平行'],['intersect','α与β相交'],['coincident','α与β重合']]
  };
  const ruleText='设α、β为有效平面，a、b为α内两条不同的相交直线。若a、b分别平行β，则α∥β。同面、唯一相交及两项线面平行缺一不可直接套用；缺充分前提时仍需另核实际面面关系。';
  const reasons={
    different:'a在α内，而a∥β保证a不在β内，故两面不同',assumption:'反证法：暂设两面有公共点',
    planeFact:'两个不同平面有公共点，由基本事实得到唯一公共直线',
    propertyA:'a在α内、a∥β及两面交线c，应用已获线面平行性质F1',
    propertyB:'b在α内、b∥β及两面交线c，应用已获线面平行性质F1',
    transitive:'a、b不同且都平行同一直线c，使用平行传递',contradiction:'已知a、b相交，而不同平行线无公共点',
    definition:'两个不同平面没有公共点，使用面面平行定义',
    target:'先使用待证的α∥β',reverse:'将平行面的截线性质F2倒过来使用',
    picture:'投影上两面片没有接触即可',coordinates:'只核有限坐标就当作一般证明',oneLine:'只要α内一条直线平行β就够了'
  };
  const steps={
    different:{text:'α、β是两个不同的平面。',reason:'different',needs:[]},
    assume:{text:'暂设α、β有公共点（逻辑假设）。',reason:'assumption',needs:[]},
    intersection:{text:'在此假设下，两面的唯一公共直线记为c。',reason:'planeFact',needs:['different','assume']},
    aParallel:{text:'在此假设下，a∥c。',reason:'propertyA',needs:['intersection']},
    bParallel:{text:'在此假设下，b∥c。',reason:'propertyB',needs:['intersection']},
    abParallel:{text:'由两线同平行c，得到a∥b。',reason:'transitive',needs:['aParallel','bParallel']},
    contradiction:{text:'这与已知a、b相交矛盾，排除两面有公共点的假设。',reason:'contradiction',needs:['abParallel']},
    finish:{text:'α、β不同且没有公共点，因此α∥β。',reason:'definition',needs:['contradiction']}
  };
  function freeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(freeze);Object.freeze(value);}
    return value;
  }
  const sub=(p,q)=>p.map((v,i)=>v-q[i]);
  const dot=(p,q)=>p.reduce((s,v,i)=>s+v*q[i],0);
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
  function config(raw={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('请选择有限构型参数。');
    const c={caseKey:raw.caseKey===undefined?'standard':raw.caseKey,orientation:raw.orientation===undefined?'xy':raw.orientation};
    if(!cases.some(([k])=>k===c.caseKey)||!orientations.some(([k])=>k===c.orientation))throw new RangeError('请选择支持的实例和构型。');
    for(const [k,v]of Object.entries({l:4,w:3,h:2})){
      const n=raw[k]===undefined?v:raw[k];
      if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本片尺寸取2至4的整数。');
      c[k]=n;
    }
    return c;
  }
  function referenceIntersection(a,b,pair){
    if(pair!=='intersect')return null;
    // Prefer an exact original witness before division. All current cases have a shared defining point.
    for(const p of [a.p,a.q,b.p,b.q])if(G.onLine(p,a.math)&&G.onLine(p,b.math))return p.slice();
    const n=cross(a.math.d,b.math.d),t=dot(cross(sub(b.p,a.p),b.math.d),n)/dot(n,n);
    return a.p.map((v,i)=>v+t*a.math.d[i]);
  }
  function build(raw={}){
    const c=config(raw),{l,w,h}=c,k=c.caseKey;
    const base={A:[0,0,0],B:[l,0,0],C:[l,w,0],D:[0,w,0],A1:[0,0,h],B1:[l,0,h],C1:[l,w,h],D1:[0,w,h]};
    if(k==='middle')Object.assign(base,{I1:[l/2,w/2,h],J1:[l,w/2,h],K1:[l/2,w,h]});
    if(k==='tilted')Object.assign(base,{E:[l/2,0,l],F:[l/2,w,l],E1:[l/2,0,l+h],F1:[l/2,w,l+h]});
    if(k==='parallel-false')Object.assign(base,{U:[0,0,h/2],V:[l,0,h/2]});
    if(k==='outside-both')Object.assign(base,{A2:[0,0,2*h],B2:[l,0,2*h],D2:[0,w,2*h]});
    if(k==='bad-alpha')base.M1=[l/2,0,h];
    if(k==='bad-beta')base.M=[l/2,0,0];
    const rotate=p=>c.orientation==='xy'?p.slice():c.orientation==='yz'?[p[2],p[0],p[1]]:[p[1],p[2],p[0]];
    const points=Object.fromEntries(Object.entries(base).map(([n,p])=>[n,rotate(p)]));
    let an=['A1','B1','D1'],bn=['A','B','D'],ap=['A1','B1','C1','D1'],bp=['A','B','C','D'],ae=['A1','B1'],be=['A1','D1'];
    if(k==='middle'){ae=['I1','J1'];be=['I1','K1'];}
    if(k==='tilted'){an=['A1','D1','E1'];bn=['A','D','E'];ap=['A1','E1','F1','D1'];bp=['A','E','F','D'];ae=['A1','D1'];be=['A1','E1'];}
    if(k==='parallel-true')be=['D1','C1'];
    if(['parallel-false','outside-a','outside-b','one-parallel'].includes(k)){an=['A','B','A1'];ap=['A','B','B1','A1'];}
    if(k==='parallel-false')be=['U','V'];
    if(k==='outside-a'){ae=['A1','D1'];be=['A1','B1'];}
    if(k==='outside-both'){ae=['A2','B2'];be=['A2','D2'];}
    if(k==='one-parallel')be=['A','A1'];
    if(k==='coincident-lines')be=['B1','A1'];
    if(k==='bad-a')ae=['A1','A1'];
    if(k==='bad-b')be=['A1','A1'];
    if(k==='bad-alpha')an=['A1','M1','B1'];
    if(k==='bad-beta')bn=['A','M','B'];
    if(k==='coincident-planes'){an=['A','B','D'];ap=['A','B','C','D'];ae=['A','B'];be=['A','D'];}
    function face(name,names,patch){
      const math=G.plane(...names.map(n=>points[n]));
      return math?{name,definedBy:names,math,patch:patch.map(n=>points[n])}:null;
    }
    function line(name,ends){
      const p=points[ends[0]],q=points[ends[1]],math=G.line(p,q);
      return math?{name,definedBy:ends,p,q,math}:null;
    }
    const alpha=face('α',an,ap),beta=face('β',bn,bp),a=line('a',ae),b=line('b',be);
    const pair=G.lineRelation(a?.math,b?.math),R=referenceIntersection(a,b,pair);
    const referencePosition=Object.fromEntries([['alpha',alpha],['beta',beta]].map(([name,f])=>[name,!R?'noUniquePoint':!f?'undefined':G.onPlane(R,f.math)?'on':'outside']));
    const aBeta=G.linePlane(a?.math,beta?.math).relation,bBeta=G.linePlane(b?.math,beta?.math).relation;
    const conditions={aContained:G.linePlane(a?.math,alpha?.math).relation==='contained',bContained:G.linePlane(b?.math,alpha?.math).relation==='contained',intersection:pair==='intersect',aParallel:aBeta==='parallel',bParallel:bBeta==='parallel'};
    const planes=G.planeRelation(alpha?.math,beta?.math);let actualLine=null;
    if(planes.relation==='intersect'){
      const common=Object.values(points).filter(p=>G.onPlane(p,alpha.math)&&G.onPlane(p,beta.math));
      const p=common[0],q=p&&common.find(q=>G.line(p,q));
      if(q)actualLine={name:'c实',p,q,math:G.line(p,q)};
      else{
        const math=planes.intersection,d=math.d.map(v=>v/Math.max(...math.d.map(Math.abs)));
        actualLine={name:'c实',math,p:math.a,q:math.a.map((v,i)=>v+Math.max(l,w,h)*d[i])};
      }
    }
    const explanations={
      standard:'两条相交参考线都在α内，并分别平行β。',middle:'参考线交于α显示片内部I1，不必采用长方体棱。',tilted:'两面为平移斜面，参考线仍共面相交且各平行β。',
      'parallel-true':'两参考线平行，没有唯一交点；本例两面仍平行，不能把缺充分前提当结论必假。',
      'parallel-false':'两条平行参考线都在侧面α内且各平行β，但两面相交；只用两条平行线不够。',
      'outside-a':'a不在α内。参考线虽相交且都平行β，所选α仍与β相交。',
      'outside-b':'b不在α内。参考线虽相交且都平行β，所选α仍与β相交。',
      'outside-both':'参考线在第三层，交点R也不在α内；本例α与β仍平行。',
      'one-parallel':'b穿过β而非平行β；参考交点R=A1，实际面面交线是底边所在的直线，两者不能混同。',
      'coincident-lines':'A1B1与B1A1是同一条直线，没有唯一参考交点；重合不算两条相交线。',
      'bad-a':'重复端点不能定义a，也没有唯一参考交点R；两平面仍有定义且实际平行。',
      'bad-b':'重复端点不能定义b，也没有唯一参考交点R；两平面仍有定义且实际平行。',
      'bad-alpha':'共线A1、M1、B1不定义唯一α，不画假面。a、b仍有实际参考交点R。',
      'bad-beta':'共线A、M、B不定义唯一β，不能指定两项线面平行或面面关系；a、b仍在有效α内相交。',
      'coincident-planes':'两平面重合，参考线落在β内而不是平行β；公共部分是整面，没有唯一面面交线。'
    };
    return freeze({config:c,signature:'plane-parallel-criterion:'+JSON.stringify(c),points,selection:{a:ae,b:be,alpha:an,beta:bn},a,b,alpha,beta,pair,R,referencePosition,actualLine,aBeta,bBeta,conditions,canApply:Object.values(conditions).every(Boolean),relation:planes.relation,explanation:explanations[k]});
  }
  function judge(scene,raw={}){
    if(!raw||typeof raw!=='object')raw={};
    const keys=[...Object.keys(conditionLabels),'canApply'];
    const parts=Object.fromEntries(keys.map(k=>[k,['yes','no'].includes(raw[k])&&((raw[k]==='yes')===(k==='canApply'?scene.canApply:scene.conditions[k]))]));
    parts.relation=Object.hasOwn(relations,raw.relation)&&raw.relation===scene.relation;
    const valid=keys.every(k=>['yes','no'].includes(raw[k]))&&Object.hasOwn(relations,raw.relation);
    return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  function judgeRule(raw={}){
    if(!raw||typeof raw!=='object')raw={};
    const correct={contained:'both',pair:'intersect',parallel:'both',conclusion:'parallel'};
    const parts=Object.fromEntries(Object.entries(correct).map(([k,v])=>[k,raw[k]===v]));
    const valid=Object.keys(correct).every(k=>ruleChoices[k].some(([v])=>v===raw[k]));
    return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean)});
  }
  const signature=scene=>scene.signature+'|five-premises-and-rule';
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
    if(!eligible(scene,answers,rule))return freeze({passed:false,type:'premises',state:null,message:'先主动核本例与一般陈述；当前例子须满足五项前提才可建立本链。'});
    if(!validState(scene,state))return freeze({passed:false,type:'stale',state:start(scene,answers,rule),message:'几何对象或证明记录已改变，旧证明失效。'});
    const reject=(type,message)=>freeze({passed:false,type,state:copy(state),message});
    if(!Object.hasOwn(steps,key)||!Object.hasOwn(reasons,reason))return reject('input','请选择论断和依据。');
    if(state.accepted.some(row=>row.key===key))return reject('duplicate','此论断已记录。');
    const step=steps[key];
    if(reason!==step.reason)return reject('reason',['target','reverse'].includes(reason)?'不能先用待证结论或倒用F2性质形成循环。':['coordinates','picture'].includes(reason)?'有限坐标和屏幕投影不能代替一般证明。':reason==='oneLine'?'只有一条平行β的面内线不够；需核两条相交参考线。':'此依据不能推出所选论断。');
    const missing=step.needs.filter(k=>!state.accepted.some(row=>row.key===k));
    if(missing.length)return reject('dependency','先建立：'+missing.map(k=>steps[k].text).join('；'));
    const accepted=copy(state).accepted.concat({key,reason}),complete=accepted.length===Object.keys(steps).length;
    return freeze({passed:true,type:'accepted',state:{signature:signature(scene),accepted,complete},message:complete?'八步一般反证链已组织完整；假设交线c已由矛盾排除，不是图中真实交线。本任务不记录主题完成。':'论断与依据已记录。'});
  }
  function undo(scene,answers,rule,state,key){
    if(!eligible(scene,answers,rule))return null;
    if(!validState(scene,state))return start(scene,answers,rule);
    const removed=new Set([key]);let changed=true;
    while(changed){changed=false;for(const [id,s]of Object.entries(steps))if(!removed.has(id)&&s.needs.some(k=>removed.has(k))){removed.add(id);changed=true;}}
    const accepted=copy(state).accepted.filter(row=>!removed.has(row.key));
    return freeze({signature:signature(scene),accepted,complete:accepted.length===Object.keys(steps).length});
  }
  return freeze({cases,orientations,conditionLabels,relations,ruleChoices,ruleText,reasons,steps,config,build,judge,judgeRule,start,submit,undo,validState});
});
