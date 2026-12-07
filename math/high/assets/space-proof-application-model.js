(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.KVSpaceProofApplication=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SCALE=90;
  const frames={
    axial:{label:'基准构型',axes:[[90,0,0],[0,90,0],[0,0,90]]},
    tilted:{label:'斜置构型',axes:[[54,72,0],[-72,54,0],[0,0,90]]},
    spatial:{label:'空间斜置构型',axes:[[10,80,-40],[80,10,40],[40,-40,-70]]}
  };
  const variants={
    tetra:[['given','两项等距、非退化'],['withheldA','未给AB=AC，实际仍等距'],['withheldD','未给DB=DC，实际仍等距'],['unequalA','AB≠AC的实际反例'],['unequalD','DB≠DC的实际反例'],['collapsed','A、D、O共线的退化对照']],
    box:[['given','正方形底面、直长方体'],['withheldSquare','未给正方形，实际仍为正方形'],['withheldNormal','未给竖棱垂直底面，实际仍垂直'],['rectangle','底面宽、深相差1的矩形反例'],['slanted','竖棱倾斜的实际反例'],['collapsed','高度为0的退化对照']]
  };
  const add=(p,q)=>p.map((v,i)=>v+q[i]);
  const sub=(p,q)=>p.map((v,i)=>v-q[i]);
  const mul=(p,k)=>p.map(v=>v*k);
  const dot=(p,q)=>p.reduce((s,v,i)=>s+v*q[i],0);
  const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];
  const zero=p=>p.every(v=>v===0);
  const distance2=(p,q)=>dot(sub(p,q),sub(p,q));
  function freeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      Object.values(value).forEach(freeze);Object.freeze(value);
    }
    return value;
  }
  function config(raw={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw new RangeError('构型须为有限参数记录。');
    const task=raw.task===undefined?'tetra':raw.task;
    if(!Object.hasOwn(variants,task))throw new RangeError('请选择支持的应用任务。');
    const c={task,variant:raw.variant===undefined?'given':raw.variant,frame:raw.frame===undefined?'axial':raw.frame,orientation:raw.orientation===undefined?0:raw.orientation};
    if(!variants[task].some(([key])=>key===c.variant)||!Object.hasOwn(frames,c.frame)||![0,1,2].includes(c.orientation))throw new RangeError('请选择支持的构型与对照。');
    for(const key of task==='tetra'?['s','a','h']:['w','h']){
      const n=raw[key]===undefined?3:raw[key];
      if(!Number.isInteger(n)||n<2||n>4)throw new RangeError('本片长度参数取2至4的整数。');
      c[key]=n;
    }
    if(task==='tetra'){
      c.shift=raw.shift===undefined?0:raw.shift;
      if(![-2,0,2].includes(c.shift))throw new RangeError('顶点侧移取−2、0或2。');
    }
    return c;
  }
  function build(raw={}){
    const c=config(raw),[u,v,w]=frames[c.frame].axes,k=c.orientation;
    let q,edges,given,lineNames,planeNames,patchNames,prompt;
    if(c.task==='tetra'){
      q={O:[0,0,0],B:mul(u,-c.s),C:mul(u,c.s),A:mul(v,c.a),D:add(mul(v,c.shift),mul(w,c.h))};
      if(c.variant==='unequalA')q.A=add(q.A,mul(u,.5));
      if(c.variant==='unequalD')q.D=add(q.D,mul(u,.5));
      if(c.variant==='collapsed')q.D=mul(q.A,2);
      given={shape:c.variant!=='collapsed',first:!['withheldA','unequalA'].includes(c.variant),second:!['withheldD','unequalD'].includes(c.variant)};
      edges=[['A','B'],['A','C'],['A','D'],['B','C'],['B','D'],['C','D']];
      lineNames=['B','C'];planeNames=['A','D','O'];patchNames=['A','D','O'];
      prompt='确定O的构造并以AO、DO为本片辅助线，组织BC垂直于平面ADO的论证。非退化时给定四面体；缺已知与退化对照分别说明。';
    }else{
      const depth=c.variant==='rectangle'?c.w+1:c.w;
      const vertical=c.variant==='collapsed'?[0,0,0]:add(mul(w,c.h),c.variant==='slanted'?mul(u,.5):[0,0,0]);
      q={A:[0,0,0],B:mul(u,c.w),C:add(mul(u,c.w),mul(v,depth)),D:mul(v,depth)};
      for(const n of ['A','B','C','D'])q[n+'1']=add(q[n],vertical);
      q.O=mul(add(q.A,q.C),.5);q.O1=add(q.O,vertical);
      given={shape:c.variant!=='collapsed',first:!['withheldSquare','rectangle'].includes(c.variant),second:!['withheldNormal','slanted','collapsed'].includes(c.variant)};
      edges=[['A','B'],['B','C'],['C','D'],['D','A'],['A1','B1'],['B1','C1'],['C1','D1'],['D1','A1'],['A','A1'],['B','B1'],['C','C1'],['D','D1']];
      lineNames=['B','D'];planeNames=['A','C','A1'];patchNames=['A','C','C1','A1'];
      prompt='组织BD垂直于对角平面ACC1A1的论证。本片允许AC配AA1、CC1或过O=AC∩BD所作的平行AA1的OO1；实际采用所选路线。';
    }
    q=Object.fromEntries(Object.entries(q).map(([name,p])=>[name,p.slice(k).concat(p.slice(0,k))]));
    const line=sub(q[lineNames[1]],q[lineNames[0]]),normal=cross(sub(q[planeNames[1]],q[planeNames[0]]),sub(q[planeNames[2]],q[planeNames[0]]));
    const defined=!zero(line)&&!zero(normal),perpendicular=defined&&zero(cross(line,normal));
    const actual=c.task==='tetra'?{
      first:distance2(q.A,q.B)===distance2(q.A,q.C),second:distance2(q.D,q.B)===distance2(q.D,q.C)
    }:{
      first:distance2(q.A,q.B)===distance2(q.B,q.C),second:!zero(sub(q.A1,q.A))&&dot(sub(q.A1,q.A),sub(q.B,q.A))===0&&dot(sub(q.A1,q.A),sub(q.D,q.A))===0
    };
    Object.assign(actual,{defined,perpendicular,relation:!defined?'undefined':perpendicular?'perpendicular':'intersect',intersection:defined?q.O.map(x=>x/SCALE):null,foot:perpendicular?q.O.map(x=>x/SCALE):null});
    return freeze({config:c,signature:'space-application:'+JSON.stringify(c),qpoints:q,points:Object.fromEntries(Object.entries(q).map(([n,p])=>[n,p.map(x=>x/SCALE)])),edges,given,actual,lineNames,planeNames,patchNames,prompt});
  }
  const yesNo=[['yes','已明确给定'],['no','未给定或不满足']];
  function fields(scene){
    const tetra=scene.config.task==='tetra';
    return freeze({
      goal:{label:'待证关系',options:[['perpendicular','直线垂直于平面'],['parallel','直线平行于平面'],['contained','直线在平面内']]},
      targetLine:{label:'待证直线',options:tetra?[['BC','BC'],['AD','AD'],['AO','AO']]:[['BD','BD'],['AC','AC'],['AA1','AA1']]},
      targetPlane:{label:'目标平面',options:tetra?[['ADO','ADO'],['ABC','ABC'],['BCD','BCD']]:[['ACC1A1','ACC1A1'],['ABCD','ABCD'],['ABB1A1','ABB1A1']]},
      shape:{label:'非退化图体条件',options:yesNo},
      first:{label:tetra?'条件AB=AC':'底面是正方形',options:yesNo},
      second:{label:tetra?'条件DB=DC':'竖棱垂直于底面',options:yesNo},
      point:{label:tetra?'O的构造':'辅助点O（AA1/CC1路线可不构造）',options:tetra?[['midBC','BC的中点'],['midAD','AD的中点'],['vertexB','取O=B']]:[['notNeeded','本路线不需构造O'],['diagonalIntersection','底面AC与BD的交点'],['midAB','AB的中点'],['vertexA','取O=A']]},
      line1:{label:'第一条参考线',options:tetra?[['AO','AO'],['DO','DO'],['AD','AD'],['BC','BC']]:[['AC','AC'],['AA1','AA1'],['CC1','CC1'],['OO1','OO1'],['BB1','BB1'],['BD','BD']]},
      line2:{label:'第二条参考线',options:tetra?[['DO','DO'],['AO','AO'],['AD','AD'],['BC','BC']]:[['AA1','AA1'],['CC1','CC1'],['OO1','OO1'],['AC','AC'],['BB1','BB1'],['BD','BD']]},
      eligible:{label:'本片已知与构造能否建立这条证明链？',options:[['yes','可以建立'],['no','当前已知或对象不足，不能按本链证明']]}
    });
  }
  function preview(scene,raw={}){
    if(!raw||typeof raw!=='object')raw={};
    const q=Object.fromEntries(Object.entries(scene.qpoints).map(([n,p])=>[n,p.slice()])),tetra=scene.config.task==='tetra';
    let O=null;
    if(tetra){
      if(raw.point==='midBC')O=mul(add(q.B,q.C),.5);
      if(raw.point==='midAD')O=mul(add(q.A,q.D),.5);
      if(raw.point==='vertexB')O=q.B;
    }else{
      if(raw.point==='diagonalIntersection')O=mul(add(q.A,q.C),.5);
      if(raw.point==='midAB')O=mul(add(q.A,q.B),.5);
      if(raw.point==='vertexA')O=q.A;
    }
    delete q.O;delete q.O1;
    if(O){q.O=O;if(!tetra)q.O1=add(O,sub(q.A1,q.A));}
    const ends={AO:['A','O'],DO:['D','O'],AD:['A','D'],BC:['B','C'],AC:['A','C'],AA1:['A','A1'],CC1:['C','C1'],OO1:['O','O1'],BB1:['B','B1'],BD:['B','D']};
    const line=name=>{
      if(!Object.hasOwn(ends,name))return null;
      const pair=ends[name];if(!pair.every(n=>q[n]))return null;
      const d=sub(q[pair[1]],q[pair[0]]);
      return zero(d)?null:{name,ends:pair,p:q[pair[0]],q:q[pair[1]],d};
    };
    const target=line(tetra?'BC':'BD'),references=[line(raw.line1),line(raw.line2)],names=scene.planeNames;
    const normal=names.every(n=>q[n])?cross(sub(q[names[1]],q[names[0]]),sub(q[names[2]],q[names[0]])):null;
    const planeDefined=normal!==null&&!zero(normal);
    const contained=references.map(l=>!!l&&planeDefined&&l.ends.every(n=>dot(sub(q[n],q[names[0]]),normal)===0));
    const perpendicular=references.map(l=>!!l&&!!target&&dot(l.d,target.d)===0);
    let pairRelation='undefined',intersection=null;
    if(references.every(Boolean)){
      const [l,m]=references,n=cross(l.d,m.d),delta=sub(m.p,l.p);
      if(zero(n))pairRelation=zero(cross(delta,l.d))?'coincident':'parallel';
      else if(dot(delta,n)!==0)pairRelation='skew';
      else{pairRelation='intersect';intersection=add(l.p,mul(l.d,dot(cross(delta,m.d),n)/dot(n,n))).map(x=>x/SCALE);}
    }
    return freeze({qpoints:q,points:Object.fromEntries(Object.entries(q).map(([n,p])=>[n,p.map(x=>x/SCALE)])),references,target,planeDefined,normal,contained,perpendicular,pairRelation,intersection,targetPerpendicular:!!target&&planeDefined&&zero(cross(target.d,normal))});
  }
  function gradePlan(scene,raw={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))raw={};
    const tetra=scene.config.task==='tetra',f=fields(scene),parts={};
    for(const key of Object.keys(f))parts[key]=f[key].options.some(([id])=>id===raw[key]);
    Object.assign(parts,{goal:raw.goal==='perpendicular',targetLine:raw.targetLine===(tetra?'BC':'BD'),targetPlane:raw.targetPlane===(tetra?'ADO':'ACC1A1'),point:raw.point===(tetra?'midBC':'diagonalIntersection')});
    for(const k of ['shape','first','second'])parts[k]=raw[k]===(scene.given[k]?'yes':'no');
    const selected=[raw.line1,raw.line2],has=id=>selected.includes(id);
    const route=tetra?(has('AO')&&has('DO')?'tetra':null):has('AC')?['AA1','CC1','OO1'].find(has)||null:null;
    if(!tetra&&['AA1','CC1'].includes(route)&&raw.point==='notNeeded')parts.point=true;
    if(!route){parts.line1=false;parts.line2=false;}
    const p=preview(scene,raw);
    const canProve=!!route&&parts.point&&scene.given.shape&&scene.given.first&&scene.given.second&&p.planeDefined&&p.targetPerpendicular&&p.contained.every(Boolean)&&p.perpendicular.every(Boolean)&&p.pairRelation==='intersect';
    parts.eligible=raw.eligible===(canProve?'yes':'no');
    const valid=Object.keys(f).every(key=>f[key].options.some(([id])=>id===raw[key]));
    return freeze({valid,parts,passed:valid&&Object.values(parts).every(Boolean),canProve,route,signature:JSON.stringify(Object.fromEntries(Object.keys(f).map(key=>[key,typeof raw[key]==='string'?raw[key]:''])))});
  }
  const reasons={isoA:'AB=AC，且O为BC中点：等腰三角形底边中线垂直底边',isoD:'DB=DC，且O为BC中点：等腰三角形底边中线垂直底边',planePoints:'定面点及两点落面的基本事实',nondegenerate:'所选构造与非退化条件保证唯一交点及两线不同',square:'正方形的两条对角线垂直',boxGiven:'本题明确给定竖棱垂直于底面',normalDefinition:'线面垂直定义，BD在底面内',diagonalPlane:'对角截面内的AC与相应竖棱',planeParallelConstruction:'过目标面内O作平行于面内AA1的直线，仍在该面内',parallelRight:'OO1∥AA1，且BD⊥AA1：对应平行方向的直角关系',g3:'两条相交面内线均垂直于待证线，应用线面垂直判定',picture:'看图像直角即可',target:'先使用待证线已垂直于目标平面',reverse:'将待证结论倒过来当依据',onePerp:'只需垂直于一条面内线',sameFoot:'参考线交点必须是待证线的垂足'};
  function definition(scene,raw){
    const g=gradePlan(scene,raw);if(!g.passed||!g.canProve)return null;
    let steps;
    if(g.route==='tetra')steps={
      first:{text:'BC⊥AO',reason:'isoA',needs:[]},second:{text:'BC⊥DO',reason:'isoD',needs:[]},
      contained:{text:'AO、DO都在平面ADO内',reason:'planePoints',needs:[]},intersection:{text:'AO与DO是相交于O的两条不同直线',reason:'nondegenerate',needs:[]},
      finish:{text:'BC⊥平面ADO',reason:'g3',needs:['first','second','contained','intersection']}
    };
    else{
      const aux=g.route,at=aux==='AA1'?'A':aux==='CC1'?'C':'O';
      steps={
        diagonals:{text:'BD⊥AC',reason:'square',needs:[]},vertical:{text:(aux==='CC1'?'CC1':'AA1')+'垂直于底面ABCD',reason:'boxGiven',needs:[]},
        basePerp:{text:'BD⊥'+(aux==='CC1'?'CC1':'AA1'),reason:'normalDefinition',needs:['vertical']}
      };
      if(aux==='OO1')steps.auxPerp={text:'BD⊥OO1',reason:'parallelRight',needs:['basePerp']};
      steps.contained={text:'AC与'+aux+'都在平面ACC1A1内',reason:aux==='OO1'?'planeParallelConstruction':'diagonalPlane',needs:[]};
      steps.intersection={text:'AC与'+aux+'是相交于'+at+'的两条不同直线',reason:'nondegenerate',needs:[]};
      steps.finish={text:'BD⊥平面ACC1A1',reason:'g3',needs:['diagonals',aux==='OO1'?'auxPerp':'basePerp','contained','intersection']};
    }
    const routeReasons={...reasons,nondegenerate:g.route==='tetra'
      ?'四面体非退化且O∈BC，故A、D、O不共线；AO、DO不同且交于O'
      :'AC在底面内，相应竖线不在底面内，二者不同；按构造交于'+(g.route==='AA1'?'A':g.route==='CC1'?'C':'O')};
    return freeze({route:g.route,steps,reasons:routeReasons,signature:scene.signature+'|'+g.signature});
  }
  function start(scene,raw){
    const d=definition(scene,raw);return d?freeze({signature:d.signature,accepted:[],complete:false}):null;
  }
  function validState(d,state){
    if(!state||state.signature!==d.signature||!Array.isArray(state.accepted))return false;
    const seen=new Set();
    for(const row of state.accepted){
      if(!row||typeof row!=='object')return false;
      if(!Object.hasOwn(d.steps,row.key))return false;
      const step=d.steps[row.key];
      if(!step||seen.has(row.key)||row.reason!==step.reason||!step.needs.every(key=>seen.has(key)))return false;
      seen.add(row.key);
    }
    return state.complete===(seen.size===Object.keys(d.steps).length);
  }
  function submit(scene,raw,state,key,reason){
    const d=definition(scene,raw);
    if(!d)return freeze({passed:false,type:'plan',state:null,message:'先核本题目标、已知和辅助构造；当前条件不能建立本链。缺已知不等于实际结论必假。'});
    if(!validState(d,state))return freeze({passed:false,type:'stale',state:start(scene,raw),message:'构型、方案或证明记录已改变，旧证明失效，请重新组织。'});
    const preserved=()=>({signature:state.signature,accepted:state.accepted.map(row=>({key:row.key,reason:row.reason})),complete:state.complete});
    const step=d.steps[key];
    if(!Object.hasOwn(d.steps,key)||!Object.hasOwn(reasons,reason))return freeze({passed:false,type:'input',state:preserved(),message:'请选择本路线的论断与依据。'});
    if(state.accepted.some(row=>row.key===key))return freeze({passed:false,type:'duplicate',state:preserved(),message:'这条论断已记录。'});
    if(reason!==step.reason)return freeze({passed:false,type:'reason',state:preserved(),message:reason==='sameFoot'?'G3不要求待证线经过两条参考线的交点；请核实际所需条件。':reason==='picture'?'投影不是空间证明的依据。':reason==='target'||reason==='reverse'?'不能用待证结论或倒推形成循环。':'该依据不能支持所选论断；请核本路线已有条件。'});
    const missing=step.needs.filter(need=>!state.accepted.some(row=>row.key===need));
    if(missing.length)return freeze({passed:false,type:'dependency',state:preserved(),message:'本练习先记录所需依据：'+missing.map(need=>d.steps[need].text).join('；')+'。'});
    const accepted=state.accepted.map(row=>({key:row.key,reason:row.reason})).concat({key,reason}),complete=accepted.length===Object.keys(d.steps).length;
    return freeze({passed:true,type:'accepted',state:{signature:d.signature,accepted,complete},message:complete?'已完成本片有限工具箱内的应用证明链；不代表开放证明质量或主题完成。':'论断与依据已记录。'});
  }
  function undo(scene,raw,state,key){
    const d=definition(scene,raw);if(!d)return null;if(!validState(d,state))return start(scene,raw);
    const removed=new Set([key]);let changed=true;
    while(changed){changed=false;for(const [id,s]of Object.entries(d.steps))if(!removed.has(id)&&s.needs.some(need=>removed.has(need))){removed.add(id);changed=true;}}
    const accepted=state.accepted.filter(row=>!removed.has(row.key)).map(row=>({key:row.key,reason:row.reason}));
    return freeze({signature:d.signature,accepted,complete:accepted.length===Object.keys(d.steps).length});
  }
  freeze(frames);freeze(variants);freeze(reasons);
  return freeze({SCALE,frames,variants,config,build,fields,preview,gradePlan,definition,start,submit,undo});
});
