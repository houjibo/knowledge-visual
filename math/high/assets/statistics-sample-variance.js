(function(){
  'use strict';
  const root=document.getElementById('statistics-sample-variance');
  if(!root)return;
  function openFragment(){if(location.hash==='#statistics-sample-variance')root.open=true;}
  window.addEventListener('hashchange',openFragment);
  document.getElementById('sample-variance-entry').addEventListener('click',()=>{root.open=true;});
  openFragment();
  const el=id=>root.querySelector('#'+id);
  const model=globalThis.KVSampleVariance;
  if(!model){el('sv-status').textContent='样本模型未加载，暂时无法计算。';return;}
  const select=el('sv-case'), mean=el('sv-mean'), sum=el('sv-sum'), variance=el('sv-variance');
  const number=input=>input.value.trim()===''?NaN:Number(input.value);
  let confirmed=false;
  function clear(){
    confirmed=false;mean.value='';sum.value='';variance.value='';
    el('sv-detail').hidden=true;el('sv-status').textContent='先根据编号对应的页数计算样本均值。';
    const s=model.snapshot(Number(select.value));
    el('sv-values').textContent=s.ids.map((id,i)=>id+'号：'+s.values[i]+'页').join('，')+'。样本量 '+s.n+'。';
    el('sv-rows').replaceChildren();
  }
  select.disabled=false;
  el('sv-check-mean').disabled=false;el('sv-check-variance').disabled=false;
  select.addEventListener('change',clear);
  mean.addEventListener('input',()=>{
    confirmed=false;el('sv-detail').hidden=true;sum.value='';variance.value='';
    el('sv-status').textContent='均值已修改，请重新核对。';
  });
  for(const input of [sum,variance]) input.addEventListener('input',()=>{
    el('sv-status').textContent='请核对当前离差平方和与方差。';
  });
  el('sv-check-mean').addEventListener('click',()=>{
    confirmed=model.checkMean(Number(select.value),number(mean));
    el('sv-detail').hidden=!confirmed;sum.value='';variance.value='';
    if(!confirmed){el('sv-status').textContent='均值需用四本书的页数总和除以 4。';return;}
    const s=model.snapshot(Number(select.value));
    el('sv-rows').replaceChildren(...s.values.map((value,i)=>{
      const row=document.createElement('tr');
      for(const x of [s.ids[i],value,s.deviations[i]]){
        const cell=document.createElement('td');cell.textContent=String(x);row.append(cell);
      }
      return row;
    }));
    el('sv-status').textContent='均值正确。根据各页数与均值的差，计算离差平方和与方差。';
  });
  el('sv-check-variance').addEventListener('click',()=>{
    if(!confirmed){el('sv-status').textContent='请先核对当前样本均值。';return;}
    if(!model.checkVariance(Number(select.value),number(mean),number(sum),number(variance))){
      el('sv-status').textContent='请核对离差平方和，再除以样本量 4。';return;
    }
    el('sv-status').textContent='当前样本计算相符。方差描述这四个值的离散程度，单位为页²。';
  });
  clear();
})();
