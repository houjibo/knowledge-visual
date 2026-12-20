(() => {
  'use strict';
  const model=window.KVMeasurementCollection,byId=id=>document.getElementById(id);
  const form=byId('collection-form'),analyze=byId('analyze'),feedback=byId('feedback');
  if(!model){feedback.textContent='整理模型暂不可用。';return;}
  const rows=byId('rows'),analysis=byId('analysis'),report=byId('report'),reportFeedback=byId('report-feedback');
  let result=null,plan=null,earned=false;
  const progress=window.SubjectProgress;
  function saveCompletion(){
    if(!earned)return;
    let saved=false;
    try{saved=progress?.markComplete('computer','high','measurement-collection')===true;}catch(_){}
    byId('progress-status').textContent=saved?'报告已完成，已保存本机学习进度。':'报告已完成，进度未能保存，可修复浏览器存储后重试。';
    byId('retry-save').hidden=saved;
  }
  byId('retry-save').addEventListener('click',saveCompletion);
  const units=n=>Number(n.toPrecision(8)).toString();
  function clearReport(){report.hidden=true;byId('download-report').hidden=true;report.textContent='';reportFeedback.textContent='';}
  function invalidate(){
    result=null;plan=null;analysis.hidden=true;clearReport();
    feedback.textContent='方案或读数已更改，请重新整理。';
    form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  }
  function addRow(id='',value='',unit='L'){
    const field=document.createElement('fieldset');field.className='reading-row';
    const legend=document.createElement('legend');legend.textContent='原始记录 '+(rows.children.length+1);field.append(legend);
    const grid=document.createElement('div');grid.className='row-fields';
    for(const [key,labelText] of [['id','匿名编号'],['value','读数'],['unit','单位']]){
      const label=document.createElement('label');label.textContent=labelText;
      const input=document.createElement(key==='unit'?'select':'input');input.dataset.key=key;
      if(key==='unit'){
        for(const u of ['L','mL']){const o=document.createElement('option');o.value=u;o.textContent=u;input.append(o);}
        input.value=unit;
      }else{input.inputMode=key==='id'?'numeric':'decimal';input.value=key==='id'?id:value;input.defaultValue=input.value;input.autocomplete='off';}
      label.append(input);grid.append(label);
    }
    field.append(grid);rows.append(field);
    byId('add-row').disabled=rows.children.length>=20;
    byId('remove-row').disabled=rows.children.length<=2;
  }
  function readRows(){
    return Array.from(rows.children,field=>Object.fromEntries(
      Array.from(field.querySelectorAll('[data-key]'),el=>[el.dataset.key,el.value])));
  }
  function resetRows(){rows.replaceChildren();addRow('1');addRow('2');}
  function cell(tr,text){const td=document.createElement('td');td.textContent=text;tr.append(td);}
  function render(data){
    const body=byId('clean-rows'),chart=byId('chart');body.replaceChildren();chart.replaceChildren();
    const max=Math.max(...data.rows.filter(r=>r.kind==='included').map(r=>r.litres),0);
    const labels={included:'纳入',missing:'缺失，排除',duplicate:'重复，合并'};
    for(const row of data.rows){
      const tr=document.createElement('tr');cell(tr,row.id);cell(tr,row.litres===null?'缺失':units(row.litres));cell(tr,labels[row.kind]);body.append(tr);
      if(row.kind!=='included')continue;
      const line=document.createElement('div');line.className='bar-row';
      const name=document.createElement('span');name.textContent='#'+row.id;
      const track=document.createElement('div');track.className='bar-track';
      const bar=document.createElement('div');bar.className='bar';bar.style.width=(max?100*row.litres/max:0)+'%';track.append(bar);
      const value=document.createElement('span');value.textContent=units(row.litres)+' L';
      line.append(name,track,value);chart.append(line);
    }
    byId('summary').textContent='有效 '+data.count+' 条，均值 '+units(data.mean)+' L，缺失 '+data.missing+' 条，重复 '+data.duplicates+' 条。';
  }
  form.addEventListener('input',event=>{
    if(event.target.closest('#analysis'))clearReport();else invalidate();
  });
  form.addEventListener('change',event=>{
    if(event.target.closest('#analysis'))clearReport();else invalidate();
  });
  byId('add-row').addEventListener('click',()=>{if(rows.children.length<20){addRow(String(rows.children.length+1));invalidate();}});
  byId('remove-row').addEventListener('click',()=>{
    if(rows.children.length>2){rows.lastElementChild.remove();byId('add-row').disabled=false;byId('remove-row').disabled=rows.children.length<=2;invalidate();}
  });
  byId('load-example').addEventListener('click',()=>{
    rows.replaceChildren();
    for(const [id,v,u] of [['1','1','L'],['2','500','mL'],['3','','L'],['1','1000','mL']])addRow(id,v,u);
    byId('source').value='practice';invalidate();feedback.textContent='练习记录已填入，请填写采集方案。';
  });
  form.addEventListener('reset',()=>{queueMicrotask(()=>{resetRows();invalidate();});});
  form.addEventListener('submit',event=>{
    event.preventDefault();invalidate();
    const source=byId('source').value,scope=byId('scope').value.trim(),method=byId('method').value.trim();
    for(const [id,value] of [['source',source],['scope',scope],['method',method]]){
      if(!value){byId(id).setAttribute('aria-invalid','true');byId(id).focus();feedback.textContent='请先填写采集来源、范围和方法。';return;}
    }
    const data=model.process(readRows());
    if(!data.ok){
      feedback.textContent=data.error==='no-readings'?'至少需要一条有效读数。':'请检查编号、读数和重复编号的冲突。';
      if(data.errors)for(const e of data.errors){
        const field=rows.children[e.index];
        for(const el of field.querySelectorAll('[data-key]'))el.setAttribute('aria-invalid','true');
      }
      if(data.errors)rows.children[data.errors[0].index].querySelector('input').focus();
      return;
    }
    result=data;plan={source,scope,method,raw:readRows()};render(data);analysis.hidden=false;
    byId('conclusion').value='';byId('observation').value='';byId('revision').value='';
    feedback.textContent='整理完成。请依据图表填写观察和下一轮方案。';
  });
  byId('make-report').addEventListener('click',()=>{
    clearReport();if(!result||!plan)return;
    const conclusion=byId('conclusion').value,observation=byId('observation').value.trim(),revision=byId('revision').value.trim();
    if(conclusion!=='bounded'||!observation||!revision){
      reportFeedback.textContent='请选择有边界的结论，并填写观察与方案改进。';return;
    }
    report.textContent='测量报告\n来源：'+(plan.source==='observed'?'课堂实际测量（自述）':'练习数据')+
      '\n范围：'+plan.scope+'\n方法：'+plan.method+'\n有效读数：'+result.count+' 条，均值 '+units(result.mean)+' L'+
      '\n缺失：'+result.missing+' 条，重复：'+result.duplicates+' 条。结论仅适用于本次有效读数。'+
      '\n观察：'+observation+'\n下一轮改进：'+revision+
      '\n原始记录：\n'+plan.raw.map(r=>'#'+r.id+' '+(r.value.trim()===''?'缺失':r.value+' '+r.unit)).join('\n')+
      '\n整理结果：\n'+result.rows.map(r=>'#'+r.id+' '+(r.litres===null?'缺失':units(r.litres)+' L')+' '+({included:'纳入',missing:'排除',duplicate:'合并'}[r.kind])).join('\n');
    report.hidden=false;byId('download-report').hidden=false;reportFeedback.textContent='报告已整理，可对照原始记录复核。';
    earned=true;saveCompletion();
  });
  byId('download-report').addEventListener('click',()=>{
    if(report.hidden)return;
    const url=URL.createObjectURL(new Blob([report.textContent],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='measurement-report.txt';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  resetRows();analyze.disabled=false;
})();
