(() => {
  'use strict';
  const model = window.AgentEnvironmentsModel;
  const form = document.getElementById('agent-form');
  const feedback = document.getElementById('agent-feedback');
  const next = document.getElementById('agent-next');
  const reset = document.getElementById('agent-reset');
  const status = document.getElementById('agent-progress');
  const fields = ['observability', 'dynamics', 'agent'];
  let index = 0;
  let checked = false;
  let finished = false;
  const progress = window.SubjectProgress;
  if (!model || !progress) {
    feedback.textContent = '练习脚本暂不可用，请刷新页面重试。';
    return;
  }
  function show() {
    const s = model.scenarios[index];
    document.getElementById('agent-number').textContent = `场景 ${index + 1} / ${model.scenarios.length}`;
    document.getElementById('agent-step').value = index + 1;
    document.getElementById('agent-title').textContent = s.title;
    for (const key of ['state', 'observation', 'transition', 'policy']) {
      document.getElementById('agent-' + key).textContent = s[key];
    }
    for (const key of ['state', 'reading', 'action']) {
      document.getElementById('example-' + key).textContent = s.example[key];
    }
    const outcomes = document.getElementById('example-outcomes');
    outcomes.replaceChildren(...s.example.outcomes.map(value => {
      const item = document.createElement('li');
      item.textContent = value;
      return item;
    }));
    form.reset();
    checked = false;
    finished = false;
    next.disabled = true;
    next.textContent = index === model.scenarios.length - 1 ? '完成练习' : '下一场景';
    feedback.textContent = '根据场景描述选择三项判断。';
  }
  form.addEventListener('change', () => {
    if (finished) return;
    checked = false;
    next.disabled = true;
    feedback.textContent = '判断已修改，请重新核对。';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (finished) return;
    const data = new FormData(form);
    const answers = Object.fromEntries(fields.map(key => [key, data.get(key)]));
    const result = model.evaluate(model.scenarios[index].id, answers);
    checked = result.correct;
    next.disabled = !checked;
    feedback.textContent = result.results.map((r, i) =>
      `${['可观测性', '状态转移', '智能体'][i]}：${r.correct ? '正确' : '需修改'}。 ${r.reason}`
    ).join(' ');
  });
  next.addEventListener('click', () => {
    if (!checked || finished) return;
    if (index < model.scenarios.length - 1) {
      index++;
      show();
      document.getElementById('agent-title').focus();
    } else {
      finished = true;
      next.disabled = true;
      feedback.textContent += ' 四个场景已完成。';
      save();
    }
  });
  function save() {
    status.textContent = progress.markComplete('ai', 'uni', 'agent-environments')
      ? '本机已记录这个主题完成。' : '本机存储不可用，可重试保存。';
    document.getElementById('agent-save').hidden = status.textContent.includes('已记录');
  }
  document.getElementById('agent-save').addEventListener('click', () => { if (finished) save(); });
  reset.addEventListener('click', () => { index = 0; document.getElementById('agent-save').hidden = true; show(); });
  const prior = progress.read('ai', 'uni');
  if (prior === null) status.textContent = '本机进度暂不可用。';
  else if (prior['agent-environments']) status.textContent = '本机已记录这个主题完成。';
  show();
  reset.disabled = false;
  form.querySelector('button[type="submit"]').disabled = false;
})();
