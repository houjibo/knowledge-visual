(() => {
  'use strict';
  if(!window.KVReactionComposition) return;
  const {cases,counts,check}=window.KVReactionComposition;
  const byId=id=>document.getElementById('rc-'+id);
  const select=byId('case'),form=byId('form'),formula=byId('formula'),reason=byId('reason');
  const fields=[byId('first'),byId('second')],feedback=byId('feedback'),result=byId('result');
  let current=select.value;
  const drafts=new Map();
  function clear(){
    feedback.textContent='';result.hidden=true;
    for(const field of [...fields,formula,reason]) field.removeAttribute('aria-invalid');
  }
  function show(key){
    current=key;
    const c=cases[key],draft=drafts.get(key)||['','','',''];
    byId('context').textContent=c.context;
    byId('equation').textContent=c.equation;
    byId('first-label').textContent='每个 X 中 '+c.elements[0]+' 原子数';
    byId('second-label').textContent='每个 X 中 '+c.elements[1]+' 原子数';
    formula.replaceChildren(new Option('请选择化学式',''),...c.choices.map(f=>new Option(f,f)));
    fields[0].value=draft[0];fields[1].value=draft[1];formula.value=draft[2];reason.value=draft[3];
    clear();
  }
  select.addEventListener('change',()=>{
    drafts.set(current,[fields[0].value,fields[1].value,formula.value,reason.value]);
    show(select.value);
  });
  form.addEventListener('input',clear);
  byId('reset').addEventListener('click',()=>{drafts.delete(current);show(current);fields[0].focus();});
  form.addEventListener('submit',event=>{
    event.preventDefault();clear();
    const c=cases[current],status=check(c,fields.map(f=>f.value),formula.value,reason.value);
    if(status!=='correct'){
      let field,message;
      if(status.startsWith('count-')){
        const [,index,kind]=status.split('-');field=fields[Number(index)];
        message=kind==='format'?'请填写整数原子数。':'先数反应物中该元素的原子，再除以 X 前的系数。';
      }else if(status==='formula'){
        field=formula;message='检查所选化学式中的原子数是否与每个 X 的记录一致。';
      }else {field=reason;message='选择能说明原子种类与数目如何守恒的依据。';}
      field.setAttribute('aria-invalid','true');feedback.textContent=message;return;
    }
    const n=counts(c);
    byId('working').textContent=c.elements.map((e,i)=>e+' 共有 '+c.reactantCounts[i]+' 个，每个 X 中为 '
      +c.reactantCounts[i]+' ÷ '+c.coefficient+' = '+n[i]+' 个').join('。')+'。';
    byId('answer').textContent='X 可写为 '+c.formula+'。此结论依赖题设只有一种产物及给出的系数。原子计数本身不能确定所有物质的结构和性质。';
    feedback.textContent='原子数、化学式和依据相符。';result.hidden=false;
  });
  show(current);
  byId('submit').disabled=false;byId('reset').disabled=false;byId('load').hidden=true;
})();
