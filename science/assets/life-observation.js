(function(){
  'use strict';
  const m=LifeObservationModel,root=document.getElementById('sec-observe');if(!root)return;
  let state=m.create(),id='sunflower';const $=name=>document.getElementById(name);
  const wrap=body=>'<svg viewBox="0 0 360 280" role="img" aria-labelledby="lifePictureTitle lifePictureDescription"><title id="lifePictureTitle">观察图 '+(m.specimens.findIndex(s=>s.id===id)+1)+'</title><rect x="2" y="2" width="356" height="276" rx="18" fill="#f8fafc"/>'+body+'</svg>';
  function picture(key){
    if(key==='sunflower')return wrap('<g data-feature="stem"><path d="M180 248V100" stroke="#15803d" stroke-width="12"/></g><g data-feature="leaves" fill="#22c55e" stroke="#166534" stroke-width="2"><path d="M178 169Q119 112 96 157Q129 188 178 169Z"/><path d="M184 202Q243 147 270 181Q231 219 184 202Z"/></g><g data-feature="flower">'+Array.from({length:12},(_,i)=>'<ellipse cx="180" cy="42" rx="12" ry="24" transform="rotate('+(i*30)+' 180 85)" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>').join('')+'<circle cx="180" cy="85" r="31" fill="#713f12"/>'+[[169,74],[190,74],[180,90],[166,96],[194,96]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#d97706"/>').join('')+'</g>');
    if(key==='ginkgo'){
      const fan=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 44L-45 2Q-29-24 0-7Q29-24 45 2Z" fill="#65a30d" stroke="#3f6212" stroke-width="2"/><path d="M0 44L-31 0M0 44L-14-7M0 44V-7M0 44L15-7M0 44L32 0" stroke="#bef264" stroke-width="1.5"/><path d="M0 44V58" stroke="#4d7c0f" stroke-width="3"/></g>';
      return wrap('<g data-feature="trunk"><path d="M180 252V142" stroke="#854d0e" stroke-width="20"/><path d="M176 242V168" stroke="#b45309" stroke-width="3"/></g><g data-feature="branches" fill="none" stroke="#854d0e" stroke-width="10" stroke-linecap="round"><path d="M180 191L101 130M180 171L258 118M180 157V106"/></g><g data-feature="fan-leaf">'+fan(180,42,1.08)+fan(98,89,.86)+fan(260,77,.86)+'</g>');
    }
    if(key==='cat')return wrap('<g data-feature="tail"><path d="M248 154Q330 169 317 79" fill="none" stroke="#d97706" stroke-width="19" stroke-linecap="round"/></g><ellipse cx="181" cy="158" rx="83" ry="49" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><g data-feature="paws-four" fill="#d97706" stroke="#92400e" stroke-width="2">'+[104,146,197,239].map(x=>'<rect data-part="foot" x="'+x+'" y="186" width="20" height="47" rx="9"/>').join('')+'</g><circle cx="94" cy="111" r="44" fill="#fbbf24" stroke="#92400e" stroke-width="3"/><g data-feature="pointed-ears" fill="#d97706" stroke="#92400e" stroke-width="3"><path d="M54 88L53 35L88 70Z"/><path d="M107 70L136 37L138 98Z"/></g><circle cx="78" cy="109" r="5" fill="#1e293b"/><circle cx="109" cy="109" r="5" fill="#1e293b"/><path d="M87 125L99 125L93 133Z" fill="#be185d"/><path d="M68 129H38M70 136L40 144M116 129H145M115 136L143 145" stroke="#78350f" stroke-width="2"/>');
    return wrap('<path d="M238 151L317 127L283 180Z" fill="#92400e" stroke="#451a03" stroke-width="3"/><g data-feature="feathers"><ellipse cx="177" cy="146" rx="76" ry="53" fill="#a16207" stroke="#451a03" stroke-width="3"/><path d="M144 128Q193 98 233 156Q194 180 144 128Z" fill="#d6b57d" stroke="#713f12" stroke-width="3"/><path d="M160 132L212 156M171 124L222 150M157 142L201 165" stroke="#713f12" stroke-width="3"/><circle cx="119" cy="103" r="34" fill="#854d0e" stroke="#451a03" stroke-width="3"/><path d="M96 113Q116 142 142 116" fill="#fef3c7"/><circle cx="128" cy="119" r="7" fill="#292524"/><path d="M94 124Q99 147 114 131" fill="#292524"/><circle cx="105" cy="96" r="5" fill="#0f172a"/><circle cx="106" cy="94" r="1.6" fill="white"/></g><g data-feature="beak"><path d="M86 103L58 113L87 121Z" fill="#475569" stroke="#78350f" stroke-width="2"/></g><g data-feature="paws-two" fill="none" stroke="#92400e" stroke-width="5" stroke-linecap="round">'+[149,198].map(x=>'<g data-part="foot"><path d="M'+x+' 190V236M'+x+' 236L'+(x-16)+' 245M'+x+' 236L'+(x+17)+' 244M'+x+' 236V250"/></g>').join('')+'</g>');
  }
  function fieldStatus(element,correct,checked){element.setAttribute('aria-invalid',String(checked&&!correct));}
  function refresh(){
    const record=state.records[id],summary=m.summarize(state),spec=m.specimens.find(s=>s.id===id);
    $('lifeProgress').textContent='当前已核对 '+summary.currentCorrect+'/4 幅给定图。';
    $('lifeFirstScore').textContent='首次核对正确 '+summary.firstCorrect+'/4，已有首次核对 '+summary.firstChecked+'/4。';
    $('lifeName').value=record.draft.name;$('lifeGroup').value=record.draft.group;$('lifeNote').value=record.draft.note;
    root.querySelectorAll('[data-specimen]').forEach(b=>{const active=b.dataset.specimen===id;b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active);});
    root.querySelectorAll('#lifeFeatures input').forEach(box=>{box.checked=record.draft.features.includes(box.value);});
    root.querySelectorAll('#lifePicture [data-feature]').forEach(part=>part.classList.toggle('life-selected',record.draft.features.includes(part.dataset.feature)));
    const result=record.result,feedback=$('lifeRecordFeedback');feedback.setAttribute('data-correct',String(record.checked&&result.correct));
    if(!record.checked)feedback.textContent='先观察、选择，再核对；修改后需要重新核对。';
    else if(result.correct)feedback.textContent=(record.first.correct?'当前核对正确。':'订正后当前核对正确；首次核对结果保留。')+' 给定图是'+spec.name+'。这些可见特征相符。';
    else feedback.textContent='再观察这幅图。名称、动物或植物、以及可见部位需要一起核对。';
    const checked=record.checked,fields=result?result.fields:{};
    fieldStatus($('lifeName'),fields.name,checked);fieldStatus($('lifeGroup'),fields.group,checked);fieldStatus($('lifeFeatures'),fields.features,checked);
    $('lifeNameError').textContent=checked&&!fields.name?'这幅给定示意对应'+spec.name+'，再看形状线索。':'';
    $('lifeGroupError').textContent=checked&&!fields.group?'这幅给定生物属于'+(spec.group==='plant'?'植物':'动物')+'。':'';
    $('lifeFeaturesError').textContent=checked&&!fields.features?'图中可看到：'+spec.features.map(f=>m.labels[f]).join('、')+'。只勾选图中能看到的部位。':'';
    for(const [field,node] of Object.entries(comparisonIds)){$(node).value=state.comparison.draft[field];fieldStatus($(node),state.comparison.result&&state.comparison.result.fields[field],state.comparison.checked&&summary.canCompare);}
    $('lifeCompareCheck').disabled=!summary.canCompare;
    $('lifeComparePictures').hidden=!summary.canCompare;
    const c=state.comparison,out=$('lifeComparisonStatus');out.setAttribute('data-correct',String(summary.comparisonCorrect));
    out.textContent=!summary.canCompare?'先核对四幅给定图；比较草稿会保留。':!c.checked?'四幅图已核对，可以填写比较，再点击核对比较。':c.result.correct?'比较核对正确：两种植物都能看到叶；这两种动物都有足，小猫四只，麻雀两只。这只说明给定例子，不能推出所有动物都有足。':'再比较两幅植物的叶、两幅动物的足及足数；结论只说给定例子。数量填一位整数。';
  }
  function renderPicture(){
    const spec=m.specimens.find(s=>s.id===id);$('lifePicture').innerHTML=picture(id);$('lifePictureDescription').textContent=spec.description;
    const options=$('lifeFeatures');options.replaceChildren();
    for(const feature of spec.options){const label=document.createElement('label'),box=document.createElement('input'),span=document.createElement('span');box.type='checkbox';box.value=feature;box.id='life-feature-'+feature;span.textContent=m.labels[feature];label.append(box,span);options.appendChild(label);box.addEventListener('change',()=>{state=m.edit(state,id,'features',[...options.querySelectorAll('input:checked')].map(b=>b.value));refresh();});}
    refresh();
  }
  const comparisonIds={plantCommon:'lifePlantCommon',animalCommon:'lifeAnimalCommon',catFeet:'lifeCatFeet',birdFeet:'lifeBirdFeet',scope:'lifeScope'};
  root.querySelectorAll('[data-specimen]').forEach(button=>button.addEventListener('click',()=>{id=button.dataset.specimen;renderPicture();}));
  for(const [node,field,event] of [['lifeName','name','change'],['lifeGroup','group','change'],['lifeNote','note','input']])$(node).addEventListener(event,e=>{state=m.edit(state,id,field,e.target.value);refresh();});
  $('lifeCheck').addEventListener('click',()=>{state=m.check(state,id);refresh();const bad=['name','group','features'].find(f=>!state.records[id].result.fields[f]);if(bad)(bad==='features'?$('lifeFeatures').querySelector('input'):$(bad==='name'?'lifeName':'lifeGroup')).focus();});
  for(const [field,node] of Object.entries(comparisonIds))$(node).addEventListener(node.endsWith('Feet')?'input':'change',e=>{state=m.editComparison(state,field,e.target.value);refresh();});
  $('lifeCompareCheck').addEventListener('click',()=>{state=m.checkComparison(state);refresh();const field=Object.keys(comparisonIds).find(f=>!state.comparison.result.fields[f]);if(field)$(comparisonIds[field]).focus();});
  $('lifeResetRecord').addEventListener('click',()=>{state=m.resetRecord(state,id);renderPicture();$('lifeName').focus();});
  $('lifeRestart').addEventListener('click',()=>{state=m.create();id='sunflower';renderPicture();$('lifeName').focus();});
  for(const spec of m.specimens){
    const figure=document.createElement('figure'),caption=document.createElement('figcaption'),holder=document.createElement('div');holder.innerHTML=picture(spec.id);const svg=holder.firstElementChild;svg.removeAttribute('aria-labelledby');svg.setAttribute('aria-label',spec.name+'给定示意');const title=svg.querySelector('title');title.removeAttribute('id');title.textContent=spec.name+'给定示意';caption.textContent=spec.name;figure.append(svg,caption);$(spec.group==='plant'?'lifePlantPair':'lifeAnimalPair').appendChild(figure);
  }
  renderPicture();
})();
