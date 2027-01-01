(function(){
  'use strict';
  const root=document.getElementById('rational-behavior');if(!root)return;
  if(window.location.hash==='#'+root.id){const disclosure=root.closest('details');if(disclosure){disclosure.open=true;root.scrollIntoView({block:'start'});}}
  const el=id=>root.querySelector('#'+id),model=globalThis.KVRationalBehavior;
  if(!model){el('rb-status').textContent='案例模型未加载，暂时无法核对。';return;}
  const select=el('rb-case'),action=el('rb-action'),category=el('rb-category');
  function reset(){
    const c=model.item(Number(select.value));el('rb-text').textContent=c.text;
    el('rb-actions').replaceChildren(...c.actions.map(([name,score],i)=>{
      const li=document.createElement('li');li.textContent=name+'，数值 '+score+(i===c.human?'，示例中的人选择此项':'');return li;
    }));
    action.replaceChildren(new Option('请选择',''),...c.actions.map(([name],i)=>new Option(name,String(i))));
    category.value='';el('rb-status').textContent='选择一个动作，再判断它是否符合两种标准。';
  }
  for(const field of [select,action,category])field.disabled=false;
  el('rb-check').disabled=false;select.addEventListener('change',reset);
  for(const field of [action,category])field.addEventListener('change',()=>{el('rb-status').textContent='答案已修改，请重新核对。';});
  el('rb-check').addEventListener('click',()=>{
    if(action.value===''||!category.value){el('rb-status').textContent='请先选择动作和判断。';return;}
    const i=Number(select.value),j=Number(action.value);
    el('rb-status').textContent=model.classify(i,j)===category.value?'判断相符。请结合给定目标和示例选择解释。':'请分别核对目标数值与示例中的人选。';
  });
  reset();
})();
