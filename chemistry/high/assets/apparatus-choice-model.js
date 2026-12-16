(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.HighChemistryApparatus=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const generators=[
    {id:'unheated',label:'带滴液装置和导气口的反应瓶，无需加热'},
    {id:'heated',label:'带导气口的耐热试管，配加热装置'},
    {id:'closed',label:'没有导气口的密闭容器'}
  ];
  const collectors=[
    {id:'water',label:'排水收集装置'},
    {id:'up',label:'向上排空气收集装置'},
    {id:'down',label:'向下排空气收集装置'}
  ];
  const tasks={
    carbon:{
      name:'制取二氧化碳',
      prompt:'模拟目标为二氧化碳。反应物是碳酸钙固体和稀盐酸，常温下可反应。为减少气体溶于水造成的损失，选择发生和收集装置。',
      generator:'unheated',collector:'up',
      reasons:[
        {id:'carbon',label:'固液常温反应可控制液体加入；CO₂ 比空气密，且能溶于水'},
        {id:'heat',label:'固体参与的反应都需要加热，气体都适合排水收集'},
        {id:'light',label:'CO₂ 比空气轻，宜向下排空气收集'}
      ],reason:'carbon',
      explanation:'固液常温反应可采用带滴液装置和导气口的反应瓶。CO₂ 比空气密且能溶于水，减少接触水时可选向上排空气。'
    },
    peroxide:{
      name:'用溶液制取氧气',
      prompt:'模拟目标为氧气。过氧化氢溶液在二氧化锰催化下可于常温分解。希望减少与空气混合，选择发生和收集装置。',
      generator:'unheated',collector:'water',
      reasons:[
        {id:'oxygen',label:'溶液在固体催化剂作用下常温分解；O₂ 不易溶于水，可用排水法减少空气混入'},
        {id:'heat',label:'催化剂必须加热，O₂ 易溶于水'},
        {id:'light',label:'O₂ 比空气轻，应向下排空气收集'}
      ],reason:'oxygen',
      explanation:'该反应可在常温进行。O₂ 不易溶于水，排水收集可减少空气混入；初始装置内仍有空气。'
    },
    permanganate:{
      name:'由固体加热制取氧气',
      prompt:'模拟目标为氧气。高锰酸钾固体需加热分解。希望减少与空气混合，选择发生和收集装置。',
      generator:'heated',collector:'water',
      reasons:[
        {id:'solid',label:'固体需加热，需耐热发生装置；O₂ 不易溶于水，可排水收集'},
        {id:'liquid',label:'固体可在常温自行放出 O₂，发生装置无需加热'},
        {id:'light',label:'O₂ 比空气轻，应向下排空气收集'}
      ],reason:'solid',
      explanation:'高锰酸钾受热分解，发生装置需要耐热并配加热装置。O₂ 不易溶于水，排水收集可减少空气混入。'
    }
  };
  function check(id,answers){
    const t=Object.hasOwn(tasks,id)?tasks[id]:null;
    if(!t||!answers||typeof answers!=='object') return null;
    const fields=['generator','collector','reason'].map(key=>({key,correct:answers[key]===t[key]}));
    return {correct:fields.every(f=>f.correct),fields,explanation:fields.every(f=>f.correct)?t.explanation:''};
  }
  // Keep correct explanations in different positions across tasks.
  tasks.carbon.reasons.push(tasks.carbon.reasons.shift());
  tasks.peroxide.reasons.push(tasks.peroxide.reasons.shift(),tasks.peroxide.reasons.shift());
  return {generators,collectors,tasks,check};
});
