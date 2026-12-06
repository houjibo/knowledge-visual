(function() {
  'use strict';
  const M=window.KVResearchNotebook, root=document.getElementById('research-notebook');
  if(!root) return;
  if(!M){document.getElementById('research-load').textContent='课题记录模型未能加载，暂不能编辑或恢复。已有本地备份未修改，请刷新重试。';return;}
  const $=id=>document.getElementById('research-'+id);
  let draft=M.blank(), protectedStorage=false, originalRaw=null, editRevision=0, importTicket=0;
  const controls={}, labels={};
  M.steps.forEach((step,i)=>{
    const button=document.createElement('button');button.type='button';button.className='btn research-step';button.textContent=(i+1)+' '+step.title;button.dataset.step=i;button.setAttribute('aria-controls','research-pane-'+i);
    button.addEventListener('click',()=>{draft.step=i;editRevision++;clearCheck();render();save();});$('steps').append(button);
    const pane=document.createElement('section');pane.className='research-pane';pane.id='research-pane-'+i;
    const heading=document.createElement('h4');heading.textContent=step.title;heading.id='research-heading-'+i;pane.setAttribute('aria-labelledby',heading.id);pane.append(heading);
    for(const key of step.keys){
      const wrapper=document.createElement('div');wrapper.className='research-field';
      const label=document.createElement('label');label.htmlFor='research-field-'+key;labels[key]=label;
      const input=document.createElement('textarea');if(key==='title')input.rows=2;input.id=label.htmlFor;input.maxLength=M.fields[key].limit;
      input.setAttribute('aria-describedby','research-boundary research-feedback');controls[key]=input;
      input.addEventListener('input',()=>{draft.fields[key]=input.value;editRevision++;clearCheck();renderSummary();save();});
      const hint=document.createElement('small');hint.textContent='最多'+M.fields[key].limit+'字'+(key==='feedback'?'；可留空，勿为凑齐材料编造反馈。':'；保留你自己的原始表述。');
      wrapper.append(label,input,hint);pane.append(wrapper);
    }
    $('panes').append(pane);
  });
  $('notice').textContent=M.NOTICE;
  function clearCheck(){ $('feedback').textContent='';for(const input of Object.values(controls))input.removeAttribute('aria-invalid'); }
  function renderSummary(){
    const result=M.structure(draft);$('structure').textContent='材料字段：'+result.present+'/'+result.total+'项已填写（仅结构；交流反馈选填）。';
    const fragment=document.createDocumentFragment();
    for(const step of M.steps){const heading=document.createElement('h5');heading.textContent=step.title;fragment.append(heading);const list=document.createElement('dl');
      for(const key of step.keys){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=M.prompts[draft.kind][key]||M.fields[key].label;dd.textContent=draft.fields[key]||'（未填写）';list.append(dt,dd);}fragment.append(list);}
    $('review').replaceChildren(fragment);
    $('comparison-before').textContent=draft.fields.before||'（未记录检验前内容）';$('comparison-after').textContent=draft.fields.after||'（未记录修订后内容）';
  }
  function render(replaceInputs=false){
    $('kind').value=draft.kind;$('type-help').textContent=M.prompts[draft.kind].help;
    for(const button of $('steps').children){const active=Number(button.dataset.step)===draft.step;button.setAttribute('aria-pressed',String(active));if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');}
    for(let i=0;i<M.steps.length;i++)document.getElementById('research-pane-'+i).hidden=i!==draft.step;
    for(const key of Object.keys(controls)){labels[key].textContent=M.prompts[draft.kind][key]||M.fields[key].label;if(replaceInputs)controls[key].value=draft.fields[key];}
    renderSummary();
    $('replace-storage').hidden=!protectedStorage;$('old-backup').hidden=originalRaw===null;$('retry-save').hidden=protectedStorage;
  }
  function save(){
    if(protectedStorage){$('storage').textContent=originalRaw===null?'无法读取本地备份，自动保存暂停；当前编辑可导出。可刷新重试，或明确用当前草稿替换旧备份。':'旧备份无法安全读取，自动保存暂停；当前编辑仍可导出。可先导出旧备份原文，再明确选择用当前草稿替换。';return false;}
    try{localStorage.setItem(M.STORAGE_KEY,M.serialize(draft));$('storage').textContent='已保存到此浏览器。请另导出JSON备份以便换设备或恢复。';return true;}
    catch{$('storage').textContent='本地保存失败；当前内容仍在本页，请导出备份或重试保存。';return false;}
  }
  function download(text,filename,type){
    const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('kind').addEventListener('change',()=>{draft.kind=$('kind').value;editRevision++;clearCheck();render();save();});
  $('check').addEventListener('click',()=>{
    const result=M.structure(draft,draft.step);
    $('feedback').textContent=result.structureReady?'本步所列材料字段已填写；事实、方法、引用与论证仍需你和教师核查，不代表已完成课题。':'本步仍缺：'+result.missing.map(k=>M.prompts[draft.kind][k]||M.fields[k].label).join('、')+'。';
    for(const key of M.steps[draft.step].keys)controls[key].setAttribute('aria-invalid',String(result.missing.includes(key)));
    if(result.missing.length)controls[result.missing[0]].focus();else $('feedback').focus();
  });
  $('retry-save').addEventListener('click',save);
  $('replace-storage').addEventListener('click',()=>{const old=originalRaw;protectedStorage=false;if(save())originalRaw=null;else{protectedStorage=true;originalRaw=old;}render();});
  $('old-backup').addEventListener('click',()=>{if(originalRaw!==null){download(originalRaw,'课题旧备份原文.txt','text/plain;charset=utf-8');$('transfer').textContent='已导出旧备份原文，未修改本地备份。';}});
  $('export-json').addEventListener('click',()=>{download(M.serialize(draft),'数学课题草稿.json','application/json;charset=utf-8');$('transfer').textContent='已生成JSON备份下载；可用本页恢复。导出不代表研究完成。';});
  $('export-text').addEventListener('click',()=>{download('\ufeff'+M.report(draft),'数学课题研究草稿.txt','text/plain;charset=utf-8');$('transfer').textContent='已生成UTF-8文本下载，请保存并逐项复核。';});
  $('import').addEventListener('change',async event=>{
    const ticket=++importTicket, file=event.target.files[0], revision=editRevision;
    if(!file){$('transfer').textContent='未选择文件，当前草稿保持。';return;}
    try{
      if(file.size>M.MAX_FILE_BYTES)throw new Error('备份超过512 KiB，当前草稿保持。');
      $('transfer').textContent='正在读取备份……';const text=await file.text();if(ticket!==importTicket)return;
      const candidate=M.parse(text);
      if(revision!==editRevision)throw new Error('读取期间草稿已修改，请重新选择备份；当前修改保持。');
      draft=candidate;editRevision++;protectedStorage=false;originalRaw=null;clearCheck();render(true);save();$('transfer').textContent='已恢复所选备份；请回看各步材料。结构与事实核查边界仍保持。';$('kind').focus();
    }catch(error){if(ticket===importTicket)$('transfer').textContent=error.message+' 未替换当前草稿。';}
    finally{if(ticket===importTicket)event.target.value='';}
  });
  $('new').addEventListener('click',()=>{$('new-confirmation').hidden=false;$('confirm-new').focus();});
  $('cancel-new').addEventListener('click',()=>{$('new-confirmation').hidden=true;$('new').focus();});
  $('confirm-new').addEventListener('click',()=>{draft=M.blank();editRevision++;importTicket++;$('import').value='';protectedStorage=false;originalRaw=null;clearCheck();$('new-confirmation').hidden=true;render(true);save();$('transfer').textContent='已新建空白草稿。';controls.title.focus();});
  try{
    originalRaw=localStorage.getItem(M.STORAGE_KEY);
    if(originalRaw!==null){draft=M.parse(originalRaw);originalRaw=null;$('storage').textContent='已读取本地草稿，可继续修订。';}
    else $('storage').textContent='尚无本地草稿；编辑后将尝试自动保存，也可随时导出。';
  }catch{protectedStorage=true;$('storage').textContent='本地旧备份损坏、版本未知或无法读取。自动保存暂停；可继续编辑、导出，并明确选择恢复或替换。';}
  render(true);$('load').hidden=true;$('editor').disabled=false;
})();
