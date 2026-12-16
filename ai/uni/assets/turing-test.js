(() => {
  'use strict';
  const model=window.TuringTestModel,progress=window.SubjectProgress;
  const form=document.getElementById('turing-form'),feedback=document.getElementById('case-feedback');
  const back=document.getElementById('case-back'),check=document.getElementById('case-check');
  const next=document.getElementById('case-next'),reset=document.getElementById('case-reset');
  const saveButton=document.getElementById('case-save'),status=document.getElementById('case-progress');
  if(!model||!progress){feedback.textContent='练习脚本暂不可用，请刷新后重试。';return;}
  const states=model.cases.map(()=>({claim:'',reason:'',correct:false}));
  let index=0,finished=false;
  const title=document.getElementById('case-title');
  function show(){
    const c=model.cases[index],s=states[index];
    document.getElementById('case-number').textContent='案例 '+(index+1)+' / '+model.cases.length;
    title.textContent=c.title;
    document.getElementById('case-description').textContent=c.description;
    const list=document.createElement('ul');
    c.record.forEach(text=>{const li=document.createElement('li');li.textContent=text;list.append(li);});
    document.getElementById('case-record').replaceChildren(list);
    const fields=document.getElementById('case-fields');fields.replaceChildren();
    for(const q of c.questions){
      const group=document.createElement('fieldset');group.id='field-'+q.key;
      const legend=document.createElement('legend');legend.textContent=q.label;group.append(legend);
      for(const o of q.options){
        const label=document.createElement('label');label.className='case-option';
        const radio=document.createElement('input');radio.type='radio';radio.name=q.key;radio.value=o.id;radio.checked=s[q.key]===o.id;radio.disabled=finished;
        const text=document.createElement('span');text.textContent=o.label;label.append(radio,text);group.append(label);
      }
      fields.append(group);
    }
    back.disabled=index===0||finished;check.disabled=finished;
    next.disabled=!s.correct||finished;
    next.textContent=index===model.cases.length-1?'完成练习':'下一案例';
    feedback.className='status'+(s.correct?' success':'');
    feedback.textContent=s.correct?'判断正确。'+c.explanation:'根据记录选择结论和理由。';
  }
  function save(){
    const ok=progress.markComplete('ai','uni','turing-test');
    status.textContent=ok?'本机已记录这个主题完成。':'本机存储不可用，可重试保存。';
    saveButton.hidden=ok;
  }
  form.addEventListener('change',e=>{
    if(finished||!e.target.name) return;
    const s=states[index];s[e.target.name]=e.target.value;s.correct=false;
    form.querySelectorAll('fieldset').forEach(f=>f.removeAttribute('aria-invalid'));
    next.disabled=true;feedback.className='status';feedback.textContent='判断已修改，请重新核对。';
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();if(finished)return;
    const c=model.cases[index],s=states[index],r=model.evaluate(c.id,s);
    s.correct=r.correct;
    r.results.forEach(f=>{
      const field=document.getElementById('field-'+f.key);
      if(f.correct) field.removeAttribute('aria-invalid');else field.setAttribute('aria-invalid','true');
    });
    next.disabled=!r.correct;feedback.className='status '+(r.correct?'success':'error');
    feedback.textContent=r.correct?'判断正确。'+r.explanation:'结论或理由需要订正，请检查记录与证据范围。';
    if(!r.correct) document.querySelector('#field-'+r.results.find(f=>!f.correct).key+' input').focus();
  });
  back.addEventListener('click',()=>{
    if(index>0&&!finished){index--;show();title.focus();}
  });
  next.addEventListener('click',()=>{
    if(!states[index].correct||finished)return;
    if(index<model.cases.length-1){index++;show();title.focus();return;}
    const missing=states.findIndex(s=>!s.correct);
    if(missing!==-1){index=missing;show();title.focus();return;}
    finished=true;next.disabled=true;back.disabled=true;check.disabled=true;
    form.querySelectorAll('input').forEach(input=>{input.disabled=true;});feedback.textContent+=' 五个案例已完成。';save();
  });
  reset.addEventListener('click',()=>{
    states.forEach(s=>{s.claim='';s.reason='';s.correct=false;});
    index=0;finished=false;saveButton.hidden=true;status.textContent='完成全部案例后尝试保存本机进度。';show();title.focus();
  });
  saveButton.addEventListener('click',()=>{if(finished)save();});
  const prior=progress.read('ai','uni');
  if(prior===null) status.textContent='本机进度暂不可用。';
  else if(prior['turing-test']) status.textContent='本机已记录这个主题完成。';
  show();document.getElementById('case-check').disabled=false;reset.disabled=false;
})();
