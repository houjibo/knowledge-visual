(() => {
  'use strict';
  const form = document.getElementById('judgment-form');
  const feedback = document.getElementById('judgment-feedback');
  if (!window.HighAiJudgmentModel) return;
  const result = window.HighAiJudgmentModel.compare();
  document.getElementById('judgment-counts').textContent =
    `阈值 4 有 ${result.low.review} 件需复检、${result.low.missed} 件漏报。阈值 9 有 ${result.high.review} 件需复检、${result.high.missed} 件漏报。`;
  const hints = {
    capacity: `阈值 4 需复检 ${result.low.review} 件，超过容量 ${result.excess} 件。`,
    deployment: '本地方案可导出规则和记录，数据留在本地，也需要本地维护。托管方案有外部依赖和传输边界。',
    risk: '阈值 9 仍有漏报。需用独立标注样本检查，并由人员复核；本例不能证明实际系统安全。',
    pilot: '有限试点可先用本地阈值 9，复核 4 件标记件并抽查 2 件未标记件。试点需记录结果，扩大前独立评估。'
  };
  function clear() {
    feedback.replaceChildren();
    for (const field of form.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
  }
  form.addEventListener('input', clear);
  form.addEventListener('reset', clear);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clear();
    const checked = window.HighAiJudgmentModel.check(Object.fromEntries(new FormData(form)));
    const list = document.createElement('ul');
    for (const [key, correct] of Object.entries(checked)) {
      const item = document.createElement('li');
      item.textContent = (correct ? '判断正确。' : '请再检查。') + hints[key];
      if (!correct) form.querySelector('[data-question="' + key + '"]').setAttribute('aria-invalid', 'true');
      list.append(item);
    }
    if (Object.values(checked).every(Boolean)) {
      const summary = document.createElement('p');
      summary.textContent = '全部判断正确。试点仍需人工复核和独立验证，本练习不记录原阈值主题进度。';
      feedback.append(summary);
    }
    feedback.append(list);
  });
  for (const button of form.querySelectorAll('button')) button.disabled = false;
  document.getElementById('judgment-load').hidden = true;
})();
