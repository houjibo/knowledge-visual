(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  if(root)root.KVWaterComposition=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  // Illustrative readings under the same temperature and pressure.
  const trials=[
    {id:'first',a:12,b:6},
    {id:'second',a:8,b:4}
  ];
  const questions=[
    {id:'identity',label:'气体身份依据来自哪里？',options:{
      volume:'仅凭体积比',tests:'独立的气体鉴别记录',position:'仅凭电极位置'},answer:'tests'},
    {id:'ratio',label:'A 与 B 的体积比是多少？',options:{
      one:'1∶1',two:'2∶1',reverse:'1∶2'},answer:'two'},
    {id:'conclusion',label:'结合身份与体积记录，能支持哪个结论？',options:{
      elements:'水由氢、氧两种元素组成',mixture:'水是氢气和氧气的混合物',mass:'氢、氧元素质量比为 2∶1'},answer:'elements'},
    {id:'missing',label:'另一份记录只有 A 为 10 mL、B 为 5 mL，没有鉴别结果。可以直接判断气体身份吗？',options:{
      yes:'可以，体积比已经足够',no:'不能，还需要独立鉴别证据',none:'不能，体积比也无法计算'},answer:'no'},
    {id:'evaporation',label:'水蒸发成水蒸气属于哪种变化？',options:{
      physical:'物理变化，物质仍是水',chemical:'化学变化，生成氢气和氧气',unknown:'只凭蒸发现象无法判断是否仍是水'},answer:'physical'}
  ];
  function reading(raw){
    const s=String(raw??'').normalize('NFKC').trim();
    return /^\d+(?:\.0+)?$/.test(s)&&Number.isFinite(Number(s))?Number(s):null;
  }
  function check(values){
    const result=[];
    for(const t of trials)for(const key of ['a','b']){
      const id=t.id+'-'+key;
      result.push({id,correct:reading(values&&values[id])===t[key]});
    }
    for(const q of questions)result.push({id:q.id,correct:!!values&&values[q.id]===q.answer});
    return {ok:result.every(r=>r.correct),results:result};
  }
  return {trials,questions,reading,check};
});
