(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.CollectionModel=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const fields={
    color:{red:'红色',blue:'蓝色',green:'绿色',yellow:'黄色',white:'白色',other:'其他或混合色'},
    shape:{long:'长条形',square:'方形',round:'圆形',other:'其他形状'},
    label:{pencil:'铅笔',eraser:'橡皮',ruler:'直尺',unknown:'暂不确定'}
  };
  const questions=[
    {id:'feature',text:'哪一项是观察到的特征？',options:{blue:'蓝色',pencil:'铅笔',ruler:'直尺'},answer:'blue',
      explanation:'颜色和形状是观察特征。铅笔、橡皮和直尺是本活动的类别标签。'},
    {id:'uncertain',text:'看不清物品用途时应该怎样处理标签？',options:{guess:'随便选一个类别',hold:'暂不使用，重新观察或请老师核对',copy:'照抄上一条'},answer:'hold',
      explanation:'不确定的标签先暂缓使用，核对实物后再决定。'},
    {id:'review',text:'修改一条记录的标签后应怎样处理？',options:{keep:'保留原来的核对结果',delete:'删除全部记录',again:'重新对照实物核对这一条'},answer:'again',
      explanation:'修改可能改变标签含义，需要重新核对该条记录。'}
  ];
  function validRecord(r){
    return !!r&&Object.keys(fields).every(k=>Object.prototype.hasOwnProperty.call(fields[k],r[k]));
  }
  function summarize(records){
    const valid=Array.isArray(records)?records.filter(validRecord):[];
    const confirmed=valid.filter(r=>r.review==='confirmed'&&r.label!=='unknown');
    const excluded=valid.filter(r=>r.review==='excluded');
    const pending=valid.length-confirmed.length-excluded.length;
    const categories=new Set(confirmed.map(r=>r.label)).size;
    return {total:valid.length,confirmed:confirmed.length,excluded:excluded.length,pending,categories,
      ready: Array.isArray(records)&&valid.length===records.length&&valid.length>=4&&pending===0&&confirmed.length>=4&&categories>=2};
  }
  function checkAnswers(answers){
    return questions.map(q=>({id:q.id,correct:!!answers&&answers[q.id]===q.answer}));
  }
  return {fields,questions,validRecord,summarize,checkAnswers};
});
