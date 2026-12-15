(()=>{
  'use strict';
  const byId=id=>document.getElementById(id);
  const form=byId('designBrief'), feedback=byId('briefFeedback'), result=byId('briefResult');
  const fields=['briefObject','briefNeed','briefLength','briefWidth','briefWall','briefBudget'].map(byId);
  if(!window.KVDesignBrief) {
    feedback.textContent='检查模型未加载。请在纸上记录问题和限制。';
    return;
  }
  byId('briefCheck').disabled=false;
  function clear(){
    result.hidden=true;result.textContent='';
    feedback.textContent='记录已修改，请重新检查。';
    fields.forEach(field=>field.removeAttribute('aria-invalid'));
  }
  form.addEventListener('input',clear);
  form.addEventListener('change',clear);
  form.addEventListener('submit',event=>{
    event.preventDefault();clear();
    const [object,need,length,width,wall,budget]=fields;
    const candidates=window.KVDesignBrief.evaluate(length.valueAsNumber,width.valueAsNumber,Number(wall.value),Number(budget.value));
    const invalid=[...(!object.value.trim()?[object]:[]),...(!need.value.trim()?[need]:[]),
      ...(!length.validity.valid||!Number.isFinite(length.valueAsNumber)?[length]:[]),
      ...(!width.validity.valid||!Number.isFinite(width.valueAsNumber)?[width]:[])];
    if(invalid.length||!candidates){
      invalid.forEach(field=>field.setAttribute('aria-invalid','true'));
      feedback.textContent='请填写收纳问题，并输入范围内的整数尺寸。';
      (invalid[0]||length).focus();return;
    }
    result.textContent='收纳物品：'+object.value.trim()+'\n问题：'+need.value.trim()+'\n尺寸：'+length.value+' × '+width.value+
      ' cm\n限制：盒壁至少 '+wall.value+' cm，原纸不超过 '+budget.value+' cm²。';
    result.hidden=false;
    feedback.textContent=candidates.length
      ?'给定纸张和裁角中有满足尺寸限制的组合。请在纸上画出方案并比较，再请同伴评阅问题描述。'
      :'给定纸张和裁角中没有满足全部尺寸限制的组合。请检查需要与材料限制，或与老师讨论其他材料。';
    feedback.textContent+=' 模型忽略纸厚、接缝和间隙，实物需试装。';
  });
})();
