(() => {
  'use strict';
  const model=window.CollectionModel, progress=window.SubjectProgress;
  const byId=id=>document.getElementById(id);
  const status=byId('record-status'), feedback=byId('check-feedback'), saved=byId('collection-progress');
  if(!model||!progress){feedback.textContent='练习脚本暂不可用，请刷新后重试。';return;}
  const form=byId('record-form'), checkForm=byId('check-form');
  const fields=Object.keys(model.fields), inputs=Object.fromEntries(fields.map(k=>[k,byId('record-'+k)]));
  const records=[];
  let serial=0,editing=null,removed=null,checked=false,finished=false;
  for(const k of fields) for(const [value,label] of Object.entries(model.fields[k])){
    const option=document.createElement('option');option.value=value;option.textContent=label;inputs[k].append(option);
  }
  function invalidate(){
    checked=false;finished=false;
    byId('finish').disabled=true;byId('save-retry').hidden=true;
    byId('check-submit').disabled=!model.summarize(records).ready||editing!==null;
    checkForm.querySelectorAll('input').forEach(i=>{i.disabled=false;});
    checkForm.querySelectorAll('input').forEach(i=>{i.checked=false;});
    checkForm.querySelectorAll('fieldset').forEach(f=>f.removeAttribute('aria-invalid'));
    feedback.className='status';feedback.textContent='复查数据集后核对三个问题。';
    saved.textContent='完成后尝试保存本机学习进度。';
  }
  function resetForm(){
    editing=null;form.reset();byId('record-add').textContent='加入记录';byId('record-cancel').hidden=true;
  }
  function render(){
    const summary=model.summarize(records);
    byId('dataset-summary').textContent='记录 '+summary.total+' 条，已确认 '+summary.confirmed+' 条，暂不使用 '+summary.excluded+' 条，待复查 '+summary.pending+' 条。已确认类别 '+summary.categories+' 个。'+
      (summary.ready?'可以核对理解。':'至少确认四条、两类文具，并复查所有记录。');
    const list=byId('record-list');list.replaceChildren();
    records.forEach((r,index)=>{
      const li=document.createElement('li'), desc=document.createElement('p');
      desc.textContent='记录 '+r.id+' · '+fields.map(k=>model.fields[k][r[k]]).join(' / ');
      li.append(desc);
      const label=document.createElement('label');label.textContent='复查记录 '+r.id+' ';
      const select=document.createElement('select');select.setAttribute('aria-label','复查记录 '+r.id);
      for(const [value,name] of [['pending','待复查'],['confirmed','已对照实物确认'],['excluded','暂不使用']]){
        const option=document.createElement('option');option.value=value;option.textContent=name;
        if(value==='confirmed'&&r.label==='unknown') option.disabled=true;
        select.append(option);
      }
      select.value=r.review;label.append(select);li.append(label);
      select.addEventListener('change',()=>{
        r.review=select.value;invalidate();render();
        byId('record-list').children[index].querySelector('select').focus();
      });
      const buttons=document.createElement('div');buttons.className='button-row';
      const edit=document.createElement('button');edit.type='button';edit.className='secondary';edit.textContent='修改记录 '+r.id;
      edit.addEventListener('click',()=>{
        editing=r.id;invalidate();for(const k of fields)inputs[k].value=r[k];
        byId('record-add').textContent='保存修改';byId('record-cancel').hidden=false;
        status.textContent='正在修改记录 '+r.id+'。';inputs.color.focus();
      });
      const del=document.createElement('button');del.type='button';del.className='secondary';del.textContent='删除记录 '+r.id;
      del.addEventListener('click',()=>{
        removed={record:r,index};records.splice(index,1);
        if(editing===r.id)resetForm();
        invalidate();render();status.textContent='记录 '+r.id+' 已删除，可恢复。';byId('record-undo').focus();
      });
      buttons.append(edit,del);li.append(buttons);list.append(li);
    });
    byId('record-undo').hidden=!removed;
    byId('check-submit').disabled=!summary.ready||editing!==null||finished;
    byId('finish').disabled=!checked||!summary.ready||editing!==null||finished;
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const value=Object.fromEntries(fields.map(k=>[k,inputs[k].value]));
    if(!model.validRecord(value))return;
    const existing=records.find(r=>r.id===editing);
    if(existing){Object.assign(existing,value,{review:'pending'});status.textContent='修改已保存，请重新复查记录 '+existing.id+'。';}
    else{const id=++serial;records.push({...value,id,review:'pending'});status.textContent='已加入记录 '+id+'，请对照实物复查。';}
    resetForm();invalidate();render();inputs.color.focus();
  });
  byId('record-cancel').addEventListener('click',()=>{resetForm();status.textContent='已取消修改。';render();inputs.color.focus();});
  byId('record-undo').addEventListener('click',()=>{
    if(!removed)return;
    const {record,index}=removed;record.review='pending';records.splice(Math.min(index,records.length),0,record);
    removed=null;invalidate();render();status.textContent='已恢复记录 '+record.id+'，请重新复查。';inputs.color.focus();
  });
  for(const q of model.questions){
    const group=document.createElement('fieldset');group.id='question-'+q.id;
    const legend=document.createElement('legend');legend.textContent=q.text;group.append(legend);
    for(const [value,label] of Object.entries(q.options)){
      const line=document.createElement('label'),radio=document.createElement('input'),span=document.createElement('span');
      radio.type='radio';radio.name=q.id;radio.value=value;span.textContent=label;line.append(radio,span);group.append(line);
    }
    byId('check-questions').append(group);
  }
  checkForm.addEventListener('change',()=>{
    if(finished)return;
    checked=false;byId('finish').disabled=true;feedback.className='status';feedback.textContent='答案已修改，请重新核对。';
    checkForm.querySelectorAll('fieldset').forEach(f=>f.removeAttribute('aria-invalid'));
  });
  checkForm.addEventListener('submit',e=>{
    e.preventDefault();if(!model.summarize(records).ready||editing!==null||finished)return;
    const answers=Object.fromEntries(new FormData(checkForm));
    const result=model.checkAnswers(answers);
    checked=result.every(r=>r.correct);byId('finish').disabled=!checked;
    result.forEach(r=>{
      const f=byId('question-'+r.id);
      if(r.correct)f.removeAttribute('aria-invalid');else f.setAttribute('aria-invalid','true');
    });
    feedback.className='status '+(checked?'success':'error');
    feedback.textContent=checked?model.questions.map(q=>q.explanation).join(' '):'有问题需要订正，请检查特征、标签和复查方法。';
    if(!checked)byId('question-'+result.find(r=>!r.correct).id).querySelector('input').focus();
  });
  function save(){
    const ok=progress.markComplete('ai','primary','data-collection');
    saved.textContent=ok?'本机已记录这个主题完成。':'本机存储不可用，可重试保存。';
    byId('save-retry').hidden=ok;
  }
  byId('finish').addEventListener('click',()=>{
    if(!checked||!model.summarize(records).ready||editing!==null)return;
    finished=true;byId('finish').disabled=true;byId('check-submit').disabled=true;
    checkForm.querySelectorAll('input').forEach(i=>{i.disabled=true;});save();
  });
  byId('save-retry').addEventListener('click',()=>{if(finished)save();});
  const prior=progress.read('ai','primary');
  if(prior===null)saved.textContent='本机进度暂不可用。';
  else if(prior['data-collection'])saved.textContent='本机已记录这个主题完成。';
  render();byId('record-add').disabled=false;
})();
