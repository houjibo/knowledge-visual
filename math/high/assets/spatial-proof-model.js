(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.KVSpatialProof=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function create({conditionLabels,steps,reasons}){
  const requiredCount=Object.keys(steps).length;
 function startProof(scene){return {signature:scene.signature,accepted:[],complete:false};}
 function submitProof(scene,state,key,reason){
  const missing=Object.keys(conditionLabels).filter(k=>!scene.conditions[k]);
  if(state.signature!==scene.signature)return {state:startProof(scene),passed:false,type:'stale',message:'几何对象已改变，原证明失效，请重新开始。'};
  if(missing.length)return {state,passed:false,type:'premises',missing,message:'所选前提不满足：'+missing.map(k=>conditionLabels[k]).join('；')+'。不能按当前前提建立本证明。'};
  if(state.complete)return {state,passed:false,type:'complete',message:'结构化证明链已组织完整；可回看或重作，不重复增加步骤。'};
  if(!Object.hasOwn(steps,key)||!Object.hasOwn(reasons,reason))return {state,passed:false,type:'input',message:'请先选择下一条论断和它的依据。'};
  if(state.accepted.some(s=>s.key===key))return {state,passed:false,type:'duplicate',message:'这条论断已经提交，不重复计步。'};
  if(reason!==steps[key].reason){const detail=reason==='picture'?'投影上的表象不是一般空间证明。':reason==='target'||reason==='reverse'?'不能使用待证结论或倒转推理形成循环论证。':reason==='spatialNonintersection'?'异面线也不相交，还缺共面依据。':'所选依据不能推出这条论断。';return {state,passed:false,type:'reason',message:detail};}
  const absent=steps[key].needs.filter(k=>!state.accepted.some(s=>s.key===k));if(absent.length)return {state,passed:false,type:'dependency',message:'先建立所需依据：'+absent.map(k=>steps[k].text).join(' ')};
  const accepted=state.accepted.concat({key,reason});return {state:{signature:scene.signature,accepted,complete:accepted.length===requiredCount},passed:true,type:'accepted',message:accepted.length===requiredCount?'已组织完整的定义/反证链；适用于满足前提的任意对象。本结构化任务不记录主题完成。':'本步论断与依据相符。'};
 }
 function undoProof(scene,state){if(state.signature!==scene.signature)return startProof(scene);return {signature:scene.signature,accepted:state.accepted.slice(0,-1),complete:false};}
  return Object.freeze({startProof,submitProof,undoProof});
 }
 return Object.freeze({create});
});
