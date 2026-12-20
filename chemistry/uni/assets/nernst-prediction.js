(function(){
  'use strict';
  const model=globalThis.KVNernstPredictionModel;
  const get=id=>document.getElementById('nernst-'+id);
  const fields=get('fields'),choice=get('case'),q=get('q'),e=get('e'),
    comparison=get('compare'),feedback=get('feedback'),concentrations=get('concentrations');
  if(!model||!fields||!choice||!q||!e||!comparison||!feedback||!concentrations)return;
  for(const row of model.cases){
    const option=document.createElement('option');option.value=row.id;
    option.textContent='Zn²⁺ '+row.zinc+' M，Cu²⁺ '+row.copper+' M';choice.append(option);
  }
  function current(){return model.cases.find(row=>row.id===choice.value);}
  function clear(){
    const row=current();q.value=e.value=comparison.value='';
    concentrations.textContent='[Zn²⁺] = '+row.zinc+' mol/L，[Cu²⁺] = '+row.copper+' mol/L。';
    feedback.textContent='计算 Q 和 E，并比较 E 与 E°。电势可保留三位小数。';
  }
  choice.addEventListener('change',clear);
  get('reset').addEventListener('click',clear);
  get('check').addEventListener('click',()=>{
    if(q.value===''||e.value===''||!comparison.value){
      feedback.textContent='请填写 Q、E 并选择电势比较。';return;
    }
    const row=current(),result=model.calculate(row.zinc,row.copper);
    const errors=[];
    if(Math.abs(Number(q.value)-result.quotient)>Math.max(1e-8,result.quotient*1e-4))errors.push('反应商');
    if(Math.abs(Number(e.value)-result.voltage)>0.001)errors.push('电势');
    if(comparison.value!==result.comparison)errors.push('电势比较');
    feedback.textContent=errors.length?'请再核对'+errors.join('、')+'。先用浓度求 Q，再代入能斯特方程。':
      '判断正确。Q = '+result.quotient+'，E = '+result.voltage.toFixed(3)+' V，ΔG = '+result.freeEnergy.toFixed(1)+' kJ/mol。';
  });
  fields.disabled=false;clear();
})();
