(() => {
  'use strict';
  const model=window.KVPaperBoxTrial,form=document.getElementById('paper-trial-form');
  const block=document.getElementById('boxBlock'),feedback=document.getElementById('paper-trial-feedback');
  const result=document.getElementById('paper-trial-result'),submit=document.getElementById('paper-trial-submit');
  if(!model||!form||!block){if(feedback)feedback.textContent='试装记录暂不可用。';return;}
  function invalidate(){
    result.hidden=true;feedback.textContent='记录第一次试装、改进和再次试装的实际观察。';
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  }
  form.addEventListener('input',invalidate);
  form.addEventListener('change',invalidate);
  form.addEventListener('reset',invalidate);
  block.addEventListener('change',()=>{form.reset();invalidate();feedback.textContent='积木已更换，请重新记录对应实物的试装。';});
  form.addEventListener('submit',event=>{
    event.preventDefault();invalidate();
    const record=Object.fromEntries(new FormData(form));record.item=block.value;
    const checked=model.check(record);
    if(!checked.ok){
      for(const key of checked.errors){
        const field=form.elements.namedItem(key);if(field)field.setAttribute('aria-invalid','true');
      }
      feedback.textContent='请补齐标出的实际测量和观察记录。尺寸使用厘米，最多一位小数。';
      form.elements.namedItem(checked.errors[0])?.focus();return;
    }
    const describe=(v)=>'底长'+v.length.toFixed(1)+' cm、底宽'+v.width.toFixed(1)+' cm、壁高'+v.height.toFixed(1)+' cm';
    feedback.textContent='两次记录已整理，请向老师展示实物和改进过程。';
    result.textContent='相对积木尺寸及 2 cm 壁高要求，第一次余量为'+describe(checked.first)+'，改进后为'+describe(checked.revised)+'。'+
      '负余量表示该尺寸不足。\n第一次试装：'+({'yes':'能放入','no':'不能放入','unsure':'尚不确定'}[record['first-fit']])+
      '。观察：'+record.observation+'。\n改进：'+record.change+'。复测：'+
      ({'yes':'能放入','no':'不能放入','unsure':'尚不确定'}[record['revised-fit']])+'。反思：'+record.reflection+'。';
    result.hidden=false;
  });
  submit.disabled=false;
})();
