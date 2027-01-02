(function () {
  'use strict';
  const model=window.GenerativeNoticesModel;
  const form=document.getElementById('notice-form'), feedback=document.getElementById('notice-feedback');
  const load=document.getElementById('notice-load'), draft=document.getElementById('notice-draft');
  const contextStatus=document.getElementById('context-status'), retry=document.getElementById('retry-notice-save');
  if (!model || !window.SubjectProgress) return;
  const viewed={ungrounded:false,grounded:false};
  const buttons=[...document.querySelectorAll('[data-context]')];
  const questions=[...form.querySelectorAll('fieldset[data-question]')];
  const submit=form.querySelector('button[type="submit"]');
  const accepted={};
  let currentQuestion=0;
  let complete=false;
  const hints={
    capability:'区分输出一个类别标签和生成新的通知文字。',
    evidence:'对照来源卡核查时间、站点与新增班次。',
    notice:'核对来源支持的内容，并保留人工审核。',
    impact:'考虑乘客按错误的时间或站点候车会发生什么。'
  };
  function save() {
    const saved=window.SubjectProgress.markComplete('ai','high','generative-public-notices');
    retry.hidden=saved;
    document.getElementById('notice-progress').textContent=saved?'本页完成进度已保存到本机。':'本页判断已通过，进度暂未保存，可重试。';
  }
  function clear() {
    feedback.textContent=''; retry.hidden=true;
    for (const field of questions) field.removeAttribute('aria-invalid');
  }
  function updateQuestion() {
    const ready=Object.values(viewed).every(Boolean);
    const answered=Object.keys(accepted).length;
    questions.forEach((field,index)=>{
      field.hidden=index!==currentQuestion;
      field.disabled=!ready || complete || index!==currentQuestion;
    });
    submit.disabled=!ready || complete;
    const progress=document.getElementById('question-progress');
    progress.textContent=complete?'审核完成 4/4。':ready
      ? `第 ${currentQuestion+1}/4 题 · 已完成 ${answered}/4`
      : `先查看两份样例 · 已查看 ${Object.values(viewed).filter(Boolean).length}/2`;
  }
  for (const button of buttons) {
    button.addEventListener('click',()=>{
      const key=button.dataset.context;
      if (!Object.prototype.hasOwnProperty.call(model.drafts,key)) return;
      viewed[key]=true;
      for (const b of buttons) b.setAttribute('aria-pressed',String(b===button));
      draft.textContent=model.drafts[key];
      contextStatus.textContent=key==='grounded'?'已查看附来源的脚本样例。':'已查看无来源的脚本样例。';
      document.getElementById('view-count').textContent='已查看 '+Object.values(viewed).filter(Boolean).length+'/2 种输入。';
      clear();
      updateQuestion();
    });
    button.disabled=false;
  }
  form.addEventListener('change',clear);
  form.addEventListener('submit',event=>{
    event.preventDefault(); clear();
    if (!Object.values(viewed).every(Boolean)) {
      feedback.textContent='请先查看两种输入对应的脚本样例。'; feedback.focus(); return;
    }
    const field=questions[currentQuestion];
    const key=field.dataset.question;
    const selected=form.querySelector('input[name="'+key+'"]:checked');
    if (!selected) {
      feedback.textContent='先选择一项判断，再提交。'; feedback.focus(); return;
    }
    const choices={...accepted,[key]:selected.value};
    const result=model.check(viewed,choices);
    if (!result.ready) {
      feedback.textContent='请先查看两种输入对应的脚本样例。'; feedback.focus(); return;
    }
    if (result.wrong.includes(key)) {
      field.setAttribute('aria-invalid','true');
      feedback.textContent=hints[key]; feedback.focus(); return;
    }
    accepted[key]=selected.value;
    if (currentQuestion<questions.length-1) {
      currentQuestion+=1;
      updateQuestion();
      feedback.textContent='判断正确。继续核对下一项。';
      questions[currentQuestion].querySelector('legend').focus();
      return;
    }
    const finalResult=model.check(viewed,accepted);
    if (finalResult.wrong.length) {
      feedback.textContent='还有判断没有通过，请继续核对。'; feedback.focus(); return;
    }
    complete=true;
    updateQuestion();
    feedback.textContent='四项判断完成。生成文字需要核对来源和影响，发布前由负责人员审核。';
    feedback.focus();
    save();
  });
  form.addEventListener('reset',()=>{
    clear();
    viewed.ungrounded=false; viewed.grounded=false;
    for (const key of Object.keys(accepted)) delete accepted[key];
    currentQuestion=0; complete=false;
    for (const b of buttons) b.setAttribute('aria-pressed','false');
    draft.textContent='选择一种输入，样例会显示在这里。';
    contextStatus.textContent='尚未查看。';
    document.getElementById('view-count').textContent='已查看 0/2 种输入。';
    document.getElementById('notice-progress').textContent='重新开始不会删除已保存的进度。';
    updateQuestion();
  });
  retry.addEventListener('click',save);
  form.querySelector('button[type="reset"]').disabled=false;
  updateQuestion();
  load.hidden=true;
})();
