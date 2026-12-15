(function(){
  'use strict';
  const model=window.WaterObservationModel, form=document.getElementById('water-record-form');
  const feedback=document.getElementById('water-record-feedback'), firstDisplay=document.getElementById('water-first-record');
  const currentDisplay=document.getElementById('water-current-record'), compare=document.getElementById('water-compare');
  const compareFeedback=document.getElementById('water-compare-feedback');
  if(!model) return;
  let first=null, accepted=false;
  const names={'a-color':'A 颜色','a-state':'A 状态','a-odor':'A 气味','b-color':'B 颜色','b-state':'B 状态','b-odor':'B 气味'};
  function record(){return Object.fromEntries(new FormData(form).entries());}
  function describe(values){
    const labels={colorless:'无色',brown:'褐色',liquid:'液态',solid:'固态',none:'无明显气味',unrecorded:'未记录'};
    return Object.keys(names).map(k=>names[k]+' '+(labels[values[k]]||'未填写')).join('，');
  }
  function clear(){
    accepted=false; compare.hidden=true; compareFeedback.textContent='';
    feedback.textContent=''; currentDisplay.textContent='';
    for(const input of form.querySelectorAll('select')) input.removeAttribute('aria-invalid');
  }
  form.addEventListener('change',clear);
  form.addEventListener('submit',event=>{
    event.preventDefault(); clear();
    const values=record(), result=model.check(values);
    if(!result.complete){feedback.textContent='先填写两个样品的颜色、状态和气味。';feedback.focus();return;}
    if(first===null){first={...values};firstDisplay.textContent='初次记录：'+describe(first);firstDisplay.hidden=false;}
    currentDisplay.textContent='当前记录：'+describe(values);
    for(const key of result.wrong) document.getElementById('water-'+key).setAttribute('aria-invalid','true');
    if(result.wrong.length){
      feedback.textContent='请对照图示和教师记录核对 '+result.wrong.map(k=>names[k]).join('、')+'。气味不能从图中判断。';
    } else {
      accepted=true; compare.hidden=false;
      feedback.textContent='记录与提供的资料一致。请比较两个样品。';
    }
    feedback.focus();
  });
  compare.addEventListener('change',()=>{compareFeedback.textContent='';});
  compare.addEventListener('submit',event=>{
    event.preventDefault();
    if(!accepted) return;
    const answer=document.getElementById('water-comparison').value;
    compareFeedback.textContent=answer===model.comparison?'比较正确。两者均为液态，颜色不同，B 的气味未记录。':'再看两个样品的状态、颜色和气味记录。';
  });
  form.addEventListener('reset',()=>{
    clear(); first=null;firstDisplay.hidden=true;firstDisplay.textContent='';
    document.getElementById('water-comparison').value='';
  });
  for(const button of document.querySelectorAll('#water-observation button')) button.disabled=false;
  document.getElementById('water-load').hidden=true;
})();
