(() => {
  'use strict';
  const model=window.KVInverseBranchProof;
  const byId=id=>document.getElementById(id);
  const form=byId('inverse-proof-form'),feedback=byId('inverse-proof-feedback'),result=byId('inverse-proof-result');
  if(!model||!form){if(feedback)feedback.textContent='练习脚本暂不可用。';return;}
  const host=byId('inverse-proof-questions');
  for(const q of model.questions){
    const group=document.createElement('fieldset');group.id='proof-'+q.id;
    const legend=document.createElement('legend');legend.textContent=q.label;group.append(legend);
    for(const [value,text] of Object.entries(q.options)){
      const label=document.createElement('label'),radio=document.createElement('input'),span=document.createElement('span');
      radio.type='radio';radio.name=q.id;radio.value=value;span.textContent=text;label.append(radio,span);group.append(label);
    }
    host.append(group);
  }
  function invalidate(){
    result.hidden=true;feedback.textContent='填写同一支上的两点，完成代数与分支判断。';
    form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));
  }
  form.addEventListener('input',invalidate);
  byId('proof-example-positive').addEventListener('click',()=>{
    byId('proof-k').value='8';byId('proof-x1').value='-4';byId('proof-x2').value='-2';invalidate();byId('proof-k').focus();
  });
  byId('proof-example-negative').addEventListener('click',()=>{
    byId('proof-k').value='-9';byId('proof-x1').value='1';byId('proof-x2').value='3';invalidate();byId('proof-k').focus();
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();invalidate();
    const data=new FormData(form),raw=Object.fromEntries(['k','x1','x2'].map(k=>[k,data.get(k)]));
    const checked=model.check(raw,Object.fromEntries(data));
    if(!checked.sample.ok){
      const s=checked.sample,field=byId('proof-'+s.field);
      feedback.textContent=s.reason==='nonzero'?'请填非零数，绝对值不超过 1000，最多三位小数。':
        s.reason==='order'?'请让 x₁ < x₂。':'请选择同一支上的两点，两个 x 必须同号。';
      field.setAttribute('aria-invalid','true');field.focus();return;
    }
    form.querySelectorAll('[aria-invalid]').forEach(f=>f.removeAttribute('aria-invalid'));
    checked.results.forEach(r=>{if(!r.correct)byId('proof-'+r.id).setAttribute('aria-invalid','true');});
    if(!checked.ok){
      feedback.textContent='有判断需要订正。先通分，再看分子和分母的符号。';
      byId('proof-'+checked.results.find(r=>!r.correct).id).querySelector('input').focus();return;
    }
    const s=checked.sample,fmt=n=>Number(n.toPrecision(6)).toString();
    feedback.textContent='判断正确。代数关系适用于任意同支的 x₁ < x₂ 和非零 k。';
    result.textContent='本次例子中 y₁ ≈ '+fmt(s.y1)+'，y₂ ≈ '+fmt(s.y2)+'，差约为 '+fmt(s.difference)+
      '。一般地，y₂ − y₁ = −k(x₂ − x₁)/(x₁x₂)。同支时分母为正，x₂ − x₁ 为正，所以差的符号与 k 相反。跨零时分母为负，两点属于不同分支。例如 k = 6，x 从 −1 到 1 时 y 从 −6 到 6，不能用它反驳各支上的递减。';
    result.hidden=false;
  });
  form.addEventListener('reset',()=>{invalidate();});
  byId('proof-submit').disabled=false;
})();
