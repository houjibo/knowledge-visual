(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.KVInverseBranchProof=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const questions=[
    {id:'difference',label:'同一函数的两点之差可写成哪一式？',options:{
      sum:'k(x₂ − x₁)/(x₁x₂)',negative:'−k(x₂ − x₁)/(x₁x₂)',product:'k(x₂ − x₁)'},answer:'negative'},
    {id:'denominator',label:'两点在同一支上时，x₁x₂ 的符号是什么？',options:{
      negative:'负',positive:'正',zero:'零'},answer:'positive'},
    {id:'order',label:'已知 x₁ < x₂，x₂ − x₁ 的符号是什么？',options:{
      zero:'零',negative:'负',positive:'正'},answer:'positive'},
    {id:'positive',label:'k > 0 时，同一支上 x 增大，y 怎样变化？',options:{
      down:'减小',up:'增大',same:'不变'},answer:'down'},
    {id:'negative',label:'k < 0 时，同一支上 x 增大，y 怎样变化？',options:{
      up:'增大',down:'减小',same:'不变'},answer:'up'},
    {id:'cross',label:'跨过 x = 0 的两点能用于证明同一支的单调性吗？',options:{
      yes:'能，任意两点都在同一支',no:'不能，两点分属不同分支',zero:'能，先令 x = 0'},answer:'no'}
  ];
  function decimal(raw){
    const s=String(raw??'').normalize('NFKC').replace(/−/g,'-').trim();
    if(!/^[+-]?(?:\d+(?:\.\d{1,3})?|\.\d{1,3})$/.test(s)) return null;
    const n=Number(s);
    return Number.isFinite(n)&&Math.abs(n)<=1000?n:null;
  }
  function example(raw){
    const values={};
    for(const key of ['k','x1','x2']){
      const n=decimal(raw&&raw[key]);
      if(n===null||n===0)return {ok:false,field:key,reason:'nonzero'};
      values[key]=n;
    }
    const {k,x1,x2}=values;
    if(x1>=x2)return {ok:false,field:'x2',reason:'order'};
    if(Math.sign(x1)!==Math.sign(x2))return {ok:false,field:'x2',reason:'branch'};
    return {ok:true,k,x1,x2,y1:k/x1,y2:k/x2,difference:-k*(x2-x1)/(x1*x2),
      direction:k>0?'decreasing':'increasing'};
  }
  function check(raw,answers){
    const sample=example(raw);
    const results=questions.map(q=>({id:q.id,correct:!!answers&&answers[q.id]===q.answer}));
    return {ok:sample.ok&&results.every(r=>r.correct),sample,results};
  }
  return {questions,decimal,example,check};
});
