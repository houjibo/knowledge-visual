(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.LifeObservationModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  function freeze(v){if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
  const specimens=freeze([
    {id:'sunflower',name:'向日葵',group:'plant',features:['leaves','stem','flower'],options:['leaves','stem','flower','fan-leaf','beak','paws-four'],description:'一根直立的绿色茎旁有宽叶；顶端黄色部分围着褐色花盘；许多小花聚在一起组成花序。'},
    {id:'ginkgo',name:'银杏',group:'plant',features:['fan-leaf','trunk','branches'],options:['fan-leaf','trunk','branches','flower','beak','paws-two'],description:'木质树干伸出枝条，枝条上有扇子形状的绿色叶。'},
    {id:'cat',name:'小猫',group:'animal',features:['paws-four','tail','pointed-ears'],options:['paws-four','tail','pointed-ears','fan-leaf','beak','flower'],description:'有尖耳、尾巴，身体下方画着四只足。图示不表示真实大小。'},
    {id:'sparrow',name:'麻雀',group:'animal',features:['paws-two','beak','feathers'],options:['paws-two','beak','feathers','pointed-ears','trunk','paws-four'],description:'头前有喙，身上有羽毛，身体下方画着两只足。图示不表示真实大小。'}
  ]);
  const labels=freeze({'leaves':'绿色的宽叶','stem':'直立的绿色茎','flower':'花盘和周围的黄色部分','fan-leaf':'扇形的叶','trunk':'木质树干','branches':'伸出的枝条','paws-four':'四只足','tail':'尾巴','pointed-ears':'尖耳','paws-two':'两只足','beak':'喙','feathers':'羽毛'});
  const find=id=>{const s=specimens.find(s=>s.id===id);if(!s)throw new RangeError('Unknown specimen');return s;};
  const blank=()=>({name:'',group:'',features:[],note:''});
  const blankComparison=()=>({plantCommon:'',animalCommon:'',catFeet:'',birdFeet:'',scope:''});
  const copy=v=>JSON.parse(JSON.stringify(v));
  function create(){return freeze({records:Object.fromEntries(specimens.map(s=>[s.id,{draft:blank(),first:null,checked:false,result:null}])),comparison:{draft:blankComparison(),checked:false,result:null}});}
  function checkDraft(id,raw){
    const s=find(id),values=Array.isArray(raw.features)?raw.features:[],unknown=values.filter(v=>!s.options.includes(v));
    const missing=s.features.filter(v=>!values.includes(v)),extra=values.filter(v=>!s.features.includes(v));
    const fields={name:raw.name===s.name,group:raw.group===s.group,features:unknown.length===0&&missing.length===0&&extra.length===0&&new Set(values).size===values.length};
    return freeze({correct:Object.values(fields).every(Boolean),fields,missing,extra,unknown});
  }
  function edit(state,id,field,value){
    const s=find(id);if(!['name','group','features','note'].includes(field))throw new RangeError('Unknown observation field');
    if(field==='features'){if(!Array.isArray(value)||!value.every(v=>s.options.includes(v))||new Set(value).size!==value.length)throw new RangeError('Invalid feature selection');}
    else if(typeof value!=='string'||field==='note'&&value.length>600)throw new TypeError('Invalid observation text');
    const next=copy(state);next.records[id].draft[field]=copy(value);next.records[id].checked=false;next.records[id].result=null;next.comparison.checked=false;next.comparison.result=null;return freeze(next);
  }
  function check(state,id){
    find(id);const next=copy(state),record=next.records[id];record.result=checkDraft(id,record.draft);record.checked=true;
    if(record.first===null)record.first={answers:copy(record.draft),correct:record.result.correct};
    return freeze(next);
  }
  function summarize(state){
    const rs=Object.values(state.records),currentCorrect=rs.filter(r=>r.checked&&r.result.correct).length;
    return freeze({firstChecked:rs.filter(r=>r.first!==null).length,firstCorrect:rs.filter(r=>r.first&&r.first.correct).length,currentCorrect,canCompare:currentCorrect===4,comparisonCorrect:currentCorrect===4&&state.comparison.checked&&state.comparison.result.correct});
  }
  function editComparison(state,field,value){
    if(!Object.hasOwn(blankComparison(),field)||typeof value!=='string')throw new TypeError('Invalid comparison field');
    const next=copy(state);next.comparison.draft[field]=value;next.comparison.checked=false;next.comparison.result=null;return freeze(next);
  }
  function checkComparison(state){
    const next=copy(state),d=next.comparison.draft,available=summarize(state).canCompare;
    const fields={plantCommon:d.plantCommon==='leaves',animalCommon:d.animalCommon==='feet',catFeet:/^[0-8]$/.test(d.catFeet)&&Number(d.catFeet)===4,birdFeet:/^[0-8]$/.test(d.birdFeet)&&Number(d.birdFeet)===2,scope:d.scope==='these-two-only'};
    next.comparison.checked=true;next.comparison.result={available,fields,correct:available&&Object.values(fields).every(Boolean)};return freeze(next);
  }
  function resetRecord(state,id){find(id);const next=copy(state);next.records[id].draft=blank();next.records[id].checked=false;next.records[id].result=null;next.comparison.checked=false;next.comparison.result=null;return freeze(next);}
  return freeze({specimens,labels,create,edit,check,checkDraft,summarize,editComparison,checkComparison,resetRecord});
});
