(function(){
  'use strict';
  const model=globalThis.KVLinearEquationLink;
  if(!model || !document.getElementById('linearEquationLink')) return;
  const el=id=>document.getElementById('le'+id);
  function options(select,values){
    select.replaceChildren();
    for(const [value,label] of [['','请选择'],...values]){
      const opt=document.createElement('option');opt.value=value;opt.textContent=label;select.append(opt);
    }
  }
  function reset(){
    const c=model.cases[Number(el('Case').value)];
    el('Equation').textContent=c.equation;
    const pairs=c.options.map(([x,y],i)=>[String(i),'('+x+', '+y+')']);
    for(const id of ['Yes','No']) options(el(id),pairs);
    for(const id of ['Rule','Vertical']) el(id).value='';
    el('Explanation').hidden=true;el('Feedback').textContent='化为 y 关于 x 的表达式，再代入有序数对核对。';
  }
  el('Case').addEventListener('change',reset);
  el('Fields').addEventListener('change',()=>{el('Explanation').hidden=true;});
  el('Reset').addEventListener('click',reset);
  el('Check').addEventListener('click',()=>{
    const index=Number(el('Case').value),c=model.cases[index];
    const number=id=>el(id).value===''?NaN:Number(el(id).value);
    const result=model.check(index,el('Rule').value,number('Yes'),number('No'),el('Vertical').value);
    const messages={input:'请完整选择表达式、有序数对和竖直直线的关系。',rule:'把方程中含 y 的项单独移到一边，核对系数。',points:'将两个数对分别代入原方程，检查等号是否成立。',vertical:'同一个 x = 2 可以对应多个 y，检查函数的唯一性。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];return;}
    el('Feedback').textContent='表达式、数对和竖直直线判断均正确。';
    el('Explanation').textContent=c.equation+' 可写为 '+c.rule+'。原方程的每组解对应直线上的一点。x = 2 的直线上有 (2, 0) 和 (2, 3)，不能表示 y 是 x 的函数。';
    el('Explanation').hidden=false;
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
