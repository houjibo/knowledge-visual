(function(){
  'use strict';
  const form=document.querySelector('#observation-form');
  if(!form) return;
  const field=id=>document.getElementById(id);
  const model=globalThis.KVObservationRecord;
  if(!model){field('feedback').textContent='记录工具加载失败，请刷新页面重试。';return;}
  const inputs=['obs-color','obs-shape','obs-start','obs-end','obs-length','obs-method'];
  inputs.forEach(id=>field(id).disabled=false);
  field('obs-submit').disabled=false;
  field('feedback').textContent='先观察实物并填写记录。';
  form.addEventListener('input',()=>{
    field('record').hidden=true;
    field('feedback').textContent='记录已修改，请重新核对。';
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    field('record').hidden=true;
    const [color,shape,start,end,length,method]=inputs.map(id=>field(id).value.trim());
    if(!color||!shape||!start||!end||!length||!method){
      field('feedback').textContent='请填写观察、读数和表达方式。';return;
    }
    const expected=model.lengthBetween(Number(start),Number(end));
    if(expected===null){
      field('feedback').textContent='请核对直尺刻度，终点应大于起点，读数在 0 到 30 cm 之间。';return;
    }
    if(Math.abs(Number(length)-expected)>1e-8){
      field('feedback').textContent='边长等于终点刻度减去起点刻度，请重新计算。';return;
    }
    field('record-text').textContent='颜色 '+color+'，形状 '+shape+'。刻度从 '+start+' cm 到 '+end+' cm，边长 '+expected+' cm。'+(method==='oral'?'选择口述。':'选择纸上画图。');
    field('feedback').textContent='读数计算相符，已整理当前记录。';
    field('record').hidden=false;
  });
})();
