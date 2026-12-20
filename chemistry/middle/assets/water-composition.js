(() => {
  'use strict';
  const model=window.KVWaterComposition,form=document.getElementById('water-composition-form');
  const feedback=document.getElementById('water-composition-feedback'),result=document.getElementById('water-composition-result');
  if(!model||!form){if(feedback)feedback.textContent='探究练习暂不可用。';return;}
  const host=document.getElementById('water-composition-questions');
  for(const q of model.questions){
    const label=document.createElement('label'),select=document.createElement('select');
    label.textContent=q.label;select.name=q.id;select.id='water-'+q.id;
    const empty=document.createElement('option');empty.value='';empty.textContent='请选择';select.append(empty);
    for(const [value,text] of Object.entries(q.options)){
      const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option);
    }
    label.append(select);
    const selected=document.createElement('span');selected.className='water-selected';selected.setAttribute('aria-hidden','true');
    const sync=()=>{selected.textContent=select.value?'当前选择 '+select.selectedOptions[0].textContent:'';};
    select.addEventListener('change',sync);
    form.addEventListener('reset',()=>{selected.textContent='';});
    const item=document.createElement('div');item.append(label,selected);host.append(item);
  }
  function invalidate(){
    result.hidden=true;feedback.textContent='记录两次模拟读数，再核对证据和结论。';
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  }
  form.addEventListener('input',invalidate);
  form.addEventListener('change',invalidate);
  form.addEventListener('reset',invalidate);
  form.addEventListener('submit',event=>{
    event.preventDefault();invalidate();
    const checked=model.check(Object.fromEntries(new FormData(form)));
    if(!checked.ok){
      const wrong=checked.results.filter(r=>!r.correct);
      for(const r of wrong)document.getElementById('water-'+r.id).setAttribute('aria-invalid','true');
      feedback.textContent='请核对标出的读数或判断。气体身份需要单独的鉴别依据。';
      document.getElementById('water-'+wrong[0].id).focus();return;
    }
    feedback.textContent='读数和判断均正确。';
    result.textContent='两次模拟读数的 A∶B 都为 2∶1。结合独立鉴别，A 为氢气，B 为氧气，支持水由氢、氧元素组成。体积比不能直接当作元素质量比。蒸发只改变水的状态。';
    result.hidden=false;
  });
  document.getElementById('water-check').disabled=false;
})();
