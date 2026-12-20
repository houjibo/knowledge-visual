(function(){
  'use strict';
  const root=document.getElementById('learning-types');
  if(!root)return;
  const el=id=>root.querySelector('#'+id);
  const model=globalThis.KVLearningTypes;
  if(!model){el('lt-status').textContent='案例模型未加载，暂时无法核对。';return;}
  const select=el('lt-case'),type=el('lt-type'),reason=el('lt-reason');
  function reset(){
    type.value='';reason.value='';
    el('lt-text').textContent=model.item(Number(select.value)).text;
    el('lt-status').textContent='选择最具体的类别和支持判断的依据。';
  }
  select.disabled=false;type.disabled=false;reason.disabled=false;el('lt-check').disabled=false;
  select.addEventListener('change',reset);
  for(const field of [type,reason])field.addEventListener('change',()=>{el('lt-status').textContent='答案已修改，请重新核对。';});
  el('lt-check').addEventListener('click',()=>{
    if(!type.value||!reason.value){el('lt-status').textContent='请先选择类别与依据。';return;}
    const r=model.check(Number(select.value),type.value,reason.value);
    el('lt-status').textContent=r.typeCorrect&&r.reasonCorrect?'类别与依据相符。':
      !r.typeCorrect?'请检查最具体的类别，并考虑是否有学习或网络层次的证据。':'类别相符，请重新核对依据。';
  });
  reset();
})();
