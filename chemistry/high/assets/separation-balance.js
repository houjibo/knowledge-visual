(function(){
  'use strict';
  const el=id=>document.getElementById('sep'+id);
  if(typeof SeparationBalanceModel==='undefined'){
    el('Feedback').textContent='模型未加载，请刷新页面重试。';return;
  }
  function reset(){
    for(const id of ['First','Second','Reason','Sand','Salt','Water'])el(id).value='';
    el('Result').hidden=true;el('Feedback').textContent='选择分离方法，填写过滤后滤液中的各物质质量。';
  }
  el('Goal').addEventListener('change',reset);
  el('Fields').addEventListener('input',()=>{el('Result').hidden=true;});
  el('Check').addEventListener('click',()=>{
    const goal=el('Goal').value,method=el('Second').value;
    if(el('First').value!=='filter'){
      el('Feedback').textContent='先考虑不溶于水的沙与盐溶液如何分开。';return;
    }
    if(['Sand','Salt','Water'].some((id,i)=>el(id).value===''||Number(el(id).value)!==[0,4,20][i])){
      el('Feedback').textContent='过滤后沙留在滤渣，溶解的盐和水进入滤液。检查质量守恒。';return;
    }
    if(!['evaporate','distill'].includes(method)||(goal==='all'&&method!=='distill') || el('Reason').value!==(method==='distill'?'collect':'salt')){
      el('Feedback').textContent='根据是否需要收集液态水，选择蒸发结晶或带冷凝收集的蒸馏。';return;
    }
    const result=SeparationBalanceModel.solve(goal,method);
    el('Result').textContent='理想分离中，滤渣为 3 g 沙，滤液含 4 g 盐和 20 g 水。'+
      (result.waterCollected?'蒸馏收集 20 g 水，容器中留下 4 g 盐。':'蒸发结晶留下 4 g 盐，20 g 水进入空气，未收集。')+
      ' 总质量为 27 g。真实操作中的残留与损失需另行测量。';
    el('Result').hidden=false;el('Feedback').textContent='方法、滤液质量和目标一致。';
  });
  reset();el('Goal').disabled=false;el('Fields').disabled=false;
})();
