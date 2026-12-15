(function () {
  'use strict';
  const model=window.GenerativeNoticesModel;
  const form=document.getElementById('notice-form'), feedback=document.getElementById('notice-feedback');
  const load=document.getElementById('notice-load'), draft=document.getElementById('notice-draft');
  const contextStatus=document.getElementById('context-status'), retry=document.getElementById('retry-notice-save');
  if (!model || !window.SubjectProgress) return;
  const viewed={ungrounded:false,grounded:false};
  const buttons=[...document.querySelectorAll('[data-context]')];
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
    for (const field of form.querySelectorAll('fieldset')) field.removeAttribute('aria-invalid');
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
    });
    button.disabled=false;
  }
  form.addEventListener('change',clear);
  form.addEventListener('submit',event=>{
    event.preventDefault(); clear();
    const choices=Object.fromEntries(new FormData(form).entries());
    const result=model.check(viewed,choices);
    if (!result.ready) {feedback.textContent='请先查看两种输入对应的脚本样例。';feedback.focus();return;}
    for (const key of result.wrong) form.querySelector('[data-question="'+key+'"]').setAttribute('aria-invalid','true');
    if (result.wrong.length) {
      feedback.textContent=result.wrong.map(key=>hints[key]).join(' ');
    } else {
      feedback.textContent='判断正确。生成文字需要核对来源和影响，发布前由负责人员审核。';
      save();
    }
    feedback.focus();
  });
  form.addEventListener('reset',()=>{
    clear(); viewed.ungrounded=false;viewed.grounded=false;
    for (const b of buttons) b.setAttribute('aria-pressed','false');
    draft.textContent='选择一种输入查看脚本样例。';
    contextStatus.textContent='尚未查看。';
    document.getElementById('view-count').textContent='已查看 0/2 种输入。';
    document.getElementById('notice-progress').textContent='重做不会删除已保存的进度。';
  });
  retry.addEventListener('click',save);
  for (const b of form.querySelectorAll('button')) b.disabled=false;
  load.hidden=true;
})();
