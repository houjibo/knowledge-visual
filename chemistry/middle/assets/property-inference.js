(function () {
  'use strict';
  const el = id => document.getElementById('property' + id);
  if (typeof PropertyInferenceModel === 'undefined') {
    el('Feedback').textContent = '推断模型未加载，请刷新页面重试。'; return;
  }
  const model = PropertyInferenceModel;
  let current;
  function render() {
    current = model.get(Number(el('Case').value));
    el('Conductivity').textContent = current.conductivity;
    el('Gas').textContent = current.gas;
    for (const id of ['Identity','Elements','Evidence']) el(id).value = '';
    el('Feedback').textContent = ''; el('Fields').disabled = false;
  }
  el('Case').addEventListener('change', render);
  el('Check').addEventListener('click', () => {
    if (el('Identity').value !== current.identity) {
      el('Feedback').textContent = current.identity === 'unknown' ? '只有溶解记录，三种候选都能溶于水。' : '结合导电性和酸反应记录排查候选。'; return;
    }
    if (el('Elements').value !== current.identity) {
      el('Feedback').textContent = '根据候选化学式识别元素，证据不足时暂不能确定。'; return;
    }
    if (el('Evidence').value !== current.evidence) {
      el('Feedback').textContent = '说明哪些观察能够区分候选，或指出现有记录的限制。'; return;
    }
    el('Feedback').textContent = current.identity === 'unknown' ?
      '正确。只有溶解记录，无法在三个候选中确定组成。' :
      '正确。在给定候选中可推断为 ' + current.formula + '，含元素 ' + current.elements + '。';
  });
  render();
})();
