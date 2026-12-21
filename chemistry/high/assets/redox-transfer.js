(function(){
  'use strict';
  const m=globalThis.KVRedoxTransfer;
  if(!m||!document.getElementById('redoxTransfer')) return;
  const el=id=>document.getElementById('rt'+id);
  const signed=n=>n>0?'+'+n:String(n).replace('-','−');
  function reset(){
    const c=m.cases[Number(el('Case').value)];
    el('Equation').textContent=c.equation;
    el('Cards').replaceChildren();
    for(let i=0;i<2;i++){
      const card=document.createElement('div');card.className='rt-card';
      const [before,after,count]=c.states[i];
      card.textContent=c.species[i]+' 中对应元素的化合价 '+signed(before)+' → '+signed(after)+'，参与变化的原子数 '+count+'。';
      el('Cards').append(card);
    }
    for(const id of ['Oxidant','Reductant']){
      const select=el(id);select.replaceChildren(new Option('请选择',''));
      c.species.forEach((s,i)=>select.add(new Option(s,i===0?'a':'b')));
    }
    el('Count').value='';el('Explanation').hidden=true;
    el('Feedback').textContent='根据化合价变化判断两种试剂和转移电子数。';
  }
  el('Case').addEventListener('change',reset);el('Reset').addEventListener('click',reset);
  el('Fields').addEventListener('input',()=>{el('Explanation').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const i=Number(el('Case').value),r=m.calculate(i),c=m.cases[i];
    const result=m.check(i,el('Oxidant').value,el('Reductant').value,el('Count').value);
    const messages={input:'请填写氧化剂、还原剂和电子数。',oxidant:'氧化剂中元素的化合价降低。',reductant:'还原剂中元素的化合价升高。',electrons:'用化合价变化量乘以相应原子数，比较失去和得到的电子数。'};
    if(result!=='correct'){el('Feedback').textContent=messages[result];el('Explanation').hidden=true;return;}
    el('Feedback').textContent='试剂与电子数均正确。';
    el('Explanation').textContent='氧化剂为 '+c.species[c.oxidant==='a'?0:1]+'，还原剂为 '+c.species[c.oxidant==='a'?1:0]+'。失去和得到的电子数均为 '+r.lost+'。';
    el('Explanation').hidden=false;
  });
  reset();el('Case').disabled=false;el('Fields').disabled=false;
})();
