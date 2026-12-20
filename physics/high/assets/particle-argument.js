(function () {
  'use strict';
  const lab=document.querySelector('#particle-argument');
  if(!lab) return;
  const field=id=>lab.querySelector('#pa-'+id);
  const model=globalThis.KVParticleArgument;
  if(!model){field('feedback').textContent='模型加载失败，请刷新页面重试。';return;}
  const scene=field('scene'), claim=field('claim'), evidence=field('evidence'), reason=field('reason');
  function show(){
    const c=model.analyze(scene.value);
    field('record').textContent='列车长 '+c.train+' m。'+(c.kind==='stations'
      ? '两站标记相距 '+c.span+' m，以车头通过两个标记为起止。'
      : '路段长 '+c.span+' m，从车头进入到车尾完全离开。');
    claim.value='';evidence.value='';reason.value='';
    field('feedback').textContent='先写出判断、证据与理由。';
    field('example').hidden=true;
  }
  function invalidate(){
    field('example').hidden=true;
    field('feedback').textContent='记录已修改，请重新比较。';
  }
  scene.addEventListener('change',show);
  [claim,evidence,reason].forEach(e=>e.addEventListener('input',invalidate));
  lab.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    field('example').hidden=true;
    const c=model.analyze(scene.value);
    if(!claim.value||!evidence.value||reason.value.trim().length<12){
      field('feedback').textContent='选择判断和证据，并用至少 12 个字写出自己的理由。';return;
    }
    const errors=[];
    if(claim.value!==c.model) errors.push('再看起止位置是否涉及车尾');
    if(evidence.value!==c.evidence) errors.push('检查所求距离与哪些长度有关');
    if(errors.length){field('feedback').textContent=errors.join('。')+'。';return;}
    field('feedback').textContent='判断和证据符合情境。请对照示例自行检查理由。';
    field('example-text').textContent='所求距离 '+c.distance+' m。'+c.explanation;
    field('example').hidden=false;
  });
  field('submit').disabled=false;
  show();
})();
