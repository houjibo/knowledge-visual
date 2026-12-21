(function(){
  'use strict';
  const model=globalThis.KVIonicEquation;
  if(!model || !document.getElementById('ionicEquationTask')) return;
  const el=id=>document.getElementById('ie'+id);
  function options(select,values){
    select.replaceChildren();
    for(const [value,label] of [['','请选择'],...values]){
      const opt=document.createElement('option'); opt.value=value;opt.textContent=label;select.append(opt);
    }
  }
  function reset(){
    const c=model.cases[Number(el('Case').value)];
    el('Full').textContent=c.full;
    options(el('Net'),model.cases.map((c,i)=>[String(i),c.net]));
    options(el('Spectators'),model.cases.map((c,i)=>[String(i),c.spectators]));
    el('Reason').value='';el('Explanation').hidden=true;
    el('Feedback').textContent='从完整离子式中找出反应前后保持不变的离子。';
  }
  el('Case').addEventListener('change',reset);
  el('Reset').addEventListener('click',reset);
  el('Fields').addEventListener('change',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const index=Number(el('Case').value),c=model.cases[index];
    const result=model.check(index,el('Net').value,el('Spectators').value,el('Reason').value);
    const messages={input:'请先选择净离子式、旁观离子和理由。',net:'比较反应前后改变的粒子，核对原子与电荷。',spectators:'找出等式两边形式和数量相同的离子。',reason:'旁观离子在反应前后保持原有形式。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];return;}
    el('Feedback').textContent='净离子式、旁观离子和理由均正确。';
    el('Explanation').textContent='删去 '+c.spectators+' 后得到 '+c.net+'。两边原子数与总电荷守恒。';
    el('Explanation').hidden=false;
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
