(()=>{
  'use strict';
  const model=window.KVStump,byId=id=>document.getElementById(id);
  const buttons=[...document.querySelectorAll('[data-feature]')];
  const choice=byId('stump-choice'),final=byId('stump-final'),reset=byId('stump-reset');
  const results=byId('stump-results'),feedback=byId('stump-feedback'),test=byId('stump-test');
  if(!model){feedback.textContent='模型暂不可用。';return;}
  const names={magnetic:'磁响应',brightness:'亮度',steel:'钢片',plastic:'塑料片'};
  let trained={},locked=false;
  function table(title,rows,predictions){
    const box=document.createElement('div'),heading=document.createElement('h3');
    heading.textContent=title;box.append(heading);
    const table=document.createElement('table');table.setAttribute('aria-label',title);
    const head=table.createTHead().insertRow();
    for(const name of ['样本','磁响应','亮度','实际类别',...(predictions?['预测类别']:[])]){
      const cell=document.createElement('th');cell.scope='col';cell.textContent=name;head.append(cell);
    }
    const body=table.createTBody();
    rows.forEach((row,i)=>{
      const r=body.insertRow();
      for(const value of [i+1,row[0],row[1],names[row[2]],...(predictions?[names[predictions[i]]]:[])])
        r.insertCell().textContent=value;
    });
    box.append(table);return box;
  }
  byId('stump-data').append(table('训练集',model.sets.train),table('验证集',model.sets.validation));
  function render(){
    results.replaceChildren();
    for(const feature of model.features){
      const rule=trained[feature];if(!rule)continue;
      const score=model.evaluate(rule,model.sets.validation);
      const p=document.createElement('p');
      p.textContent=names[feature]+'模型：小于 '+rule.threshold+' 预测'+names[rule.low]+'，其余预测'+names[rule.high]+'。训练 '+rule.trainingCorrect+'/'+model.sets.train.length+'，验证 '+score.correct+'/'+score.total+'。';
      results.append(p);
    }
    const ready=model.features.every(f=>trained[f]);
    choice.disabled=!ready||locked;final.disabled=!ready||locked;reset.disabled=Object.keys(trained).length===0;
    buttons.forEach(b=>b.disabled=Boolean(trained[b.dataset.feature])||locked);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    if(locked)return;
    const feature=b.dataset.feature;trained[feature]=model.fit(feature);render();
    feedback.textContent=choice.disabled?'模型已训练，请训练另一个模型。':'两个模型已训练，请比较验证集准确率。';
  }));
  final.addEventListener('click',()=>{
    if(locked||choice.disabled)return;
    const best=Math.max(...model.features.map(f=>model.evaluate(trained[f],model.sets.validation).correct));
    if(!choice.value||model.evaluate(trained[choice.value],model.sets.validation).correct!==best){
      feedback.textContent='请选验证准确率最高的模型。';return;
    }
    locked=true;render();
    const score=model.evaluate(trained[choice.value],model.sets.test);
    test.replaceChildren(table('最终测试集',model.sets.test,score.predictions));
    feedback.textContent='最终测试 '+score.correct+'/'+score.total+'。结果只适用于这组虚构样本。';
  });
  reset.addEventListener('click',()=>{
    trained={};locked=false;choice.value='';test.replaceChildren();render();
    feedback.textContent='已重置。再次查看同一测试集不构成新的独立评估。';
  });
  render();
})();
