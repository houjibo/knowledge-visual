(function () {
  'use strict';
  const section = document.querySelector('.ai-resource-lab');
  if (!section) return;
  const get = id => document.getElementById('ai-resource-' + id);
  const choices = ['correct', 'fastest', 'control'].map(get);
  const button = get('check');
  const status = get('status');
  const result = get('result');
  const labels = ['正常', '需复核'];

  function ready() {
    return choices.every(input => input.value !== '') &&
      typeof window.AiResourceModel?.evaluate === 'function';
  }
  function current() {
    return window.AiResourceModel.evaluate({
      dataset: get('data').value,
      requests: Number(get('requests').value),
      sensitivity: get('sensitivity').value
    });
  }
  function showInputs() {
    if (typeof window.AiResourceModel?.evaluate !== 'function') return;
    const model = current();
    get('reference').textContent = '参考样本（分值：标签）' +
      model.reference.map(item => item.score + '：' + labels[item.label]).join('，');
    get('holdout').textContent = '留出记录（分值：实际标签）' +
      model.cases.map(item => item.score + '：' + labels[item.actual]).join('，');
  }
  function reset() {
    choices.forEach(input => { input.value = ''; });
    result.hidden = true;
    status.textContent = '完成三项预测后查看结果。';
    delete status.dataset.correct;
    button.disabled = true;
    showInputs();
  }
  function update() { button.disabled = !ready(); }
  function listItem(text) {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }
  ['data', 'requests', 'sensitivity'].forEach(id => get(id).addEventListener('change', reset));
  choices.forEach(input => input.addEventListener('change', () => {
    result.hidden = true;
    delete status.dataset.correct;
    status.textContent = '核对当前预测。';
    update();
  }));
  button.addEventListener('click', () => {
    if (!ready()) return;
    const model = current();
    const checks = [Number(get('correct').value) === model.correct,
      get('fastest').value === model.fastest, get('control').value === 'audit'];
    status.dataset.correct = String(checks.every(Boolean));
    status.textContent = checks.every(Boolean) ? '三项预测正确。' :
      '请订正' + ['留出记录', '配置选择', '自主可控判断'].filter((_, i) => !checks[i]).join('、') + '。';
    get('cases').replaceChildren(...model.cases.map(item => listItem(
      '分值 ' + item.score + '，实际' + labels[item.actual] + '，预测' + labels[item.predicted] +
      (item.actual === item.predicted ? '，正确' : '，错误')
    )));
    get('options').replaceChildren(...model.options.map(option => listItem(
      option.label + '：' + option.seconds.toFixed(3) + ' 秒，' +
      (option.eligible ? '符合约束' : '不符合约束')
    )));
    const fastest = model.options.find(option => option.id === model.fastest);
    get('explanation').textContent = '留出记录正确 ' + model.correct + '/' + model.total +
      ' 条。' + model.sampleCount + ' 条参考样本共需 ' + model.distances +
      ' 次距离计算。符合约束的最短估计为' + fastest.label +
      '。改变配置不改变固定算法的预测。自主可控需核查数据、软件、更新和维护权限。';
    result.hidden = false;
  });
  reset();
  if (typeof window.AiResourceModel?.evaluate !== 'function') {
    status.textContent = '计算模型加载失败，请刷新页面后重试。';
    section.querySelectorAll('select').forEach(input => { input.disabled = true; });
  }
})();
