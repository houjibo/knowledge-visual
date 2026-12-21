(function () {
  'use strict';
  const el=id=>document.getElementById('inquiryProcess'+id);
  if (typeof InquiryProcessModel === 'undefined') {
    el('Feedback').textContent='模型未加载，请刷新页面重试。'; return;
  }
  let result=null;
  function reset() {
    result=null; el('Results').hidden=true; el('Report').hidden=true;
    el('Conclusion').value=''; el('Reason').value=''; el('Revision').value='';
    el('Feedback').textContent='';
    for (const id of ['Variable','Question','Hypothesis','Controls','Run']) el(id).disabled=false;
    el('Restart').disabled=true;
  }
  el('Restart').addEventListener('click',()=>{
    reset(); el('Controls').value=''; el('Question').value=''; el('Hypothesis').value='';
  });
  for (const id of ['Conclusion','Reason','Revision']) el(id).addEventListener('input',()=>{el('Report').hidden=true;});
  el('Variable').addEventListener('change',()=>{
    reset(); el('Controls').value=''; el('Question').value=''; el('Hypothesis').value='';
  });
  el('Run').addEventListener('click',()=>{
    if (el('Question').value.trim().length < 4 || !el('Hypothesis').value) {
      el('Feedback').textContent='先写下可比较的问题并选择预测。'; return;
    }
    if (el('Controls').value !== 'matched') {
      el('Feedback').textContent='比较时需保持其他条件相同，检查质量、体积、温度及另一变量。'; return;
    }
    reset(); result=InquiryProcessModel.run(el('Variable').value);
    el('ConditionA').textContent=result.a; el('ConditionB').textContent=result.b;
    el('ControlText').textContent=result.controls;
    for (let i=0;i<3;i++) {
      el('A'+i).textContent=result.times[0][i]; el('B'+i).textContent=result.times[1][i];
    }
    el('MeanA').textContent=result.means[0].toFixed(1);
    el('MeanB').textContent=result.means[1].toFixed(1);
    el('Results').hidden=false; el('Feedback').textContent='已生成模拟记录，请比较重复结果与原预测。';
    for (const id of ['Variable','Question','Hypothesis','Controls','Run']) el(id).disabled=true;
    el('Restart').disabled=false;
  });
  el('Check').addEventListener('click',()=>{
    if (!result) return;
    if (el('Conclusion').value !== 'limited') {
      el('Feedback').textContent='比较两组达到相同气体体积的用时，注意结论适用的条件。'; return;
    }
    if (el('Reason').value.trim().length < 4 || el('Revision').value.trim().length < 4) {
      el('Feedback').textContent='请记录证据和后续改进建议。'; return;
    }
    el('Summary').value='问题：'+el('Question').value.trim()+'\n变量：'+el('Variable').selectedOptions[0].textContent+
      '\n预测：'+el('Hypothesis').selectedOptions[0].textContent+'\nA：'+result.a+'，用时 '+result.times[0].join('、')+
      ' s\nB：'+result.b+'，用时 '+result.times[1].join('、')+' s\n控制：'+result.controls+
      '\n证据说明：'+el('Reason').value.trim()+'\n改进建议：'+el('Revision').value.trim();
    el('Report').hidden=false;
    el('Feedback').textContent='记录已整理。请与同伴比较解释，继续核查证据。';
  });
  el('Fields').disabled=false;
})();
