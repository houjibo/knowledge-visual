(()=>{
  'use strict';
  const model=window.KVCarbonStructures,fields=[...document.querySelectorAll('[data-question]')];
  const button=document.getElementById('carbon-check'),feedback=document.getElementById('carbon-feedback');
  if(!model){feedback.textContent='结构模型暂不可用。';return;}
  button.disabled=false;
  fields.forEach(f=>f.addEventListener('change',()=>{
    f.removeAttribute('aria-invalid');feedback.textContent='选择已更新，请重新核对。';
  }));
  button.addEventListener('click',()=>{
    const result=model.check(Object.fromEntries(fields.map(f=>[f.dataset.question,f.value])));
    const wrong=result.items.filter(i=>!i.correct).map(i=>i.key);
    fields.forEach(f=>f.setAttribute('aria-invalid',String(wrong.includes(f.dataset.question))));
    feedback.textContent=wrong.length?'请订正标记的判断，并对照结构和性质。':'判断正确。可用原子排列与材料性质解释这两种用途。';
  });
})();
