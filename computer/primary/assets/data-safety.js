(function () {
  'use strict';
  const panel = document.querySelector('#data-safety-extension');
  if (!panel) return;
  const find = id => panel.querySelector('#' + id);
  const model = window.DataSafetyModel;
  if (!model) {
    find('safety-status').textContent = '数据模型未加载，请刷新后重试。';
    return;
  }
  find('safety-status').textContent = '';
  for (const formId of ['safety-sharing', 'safety-platform']) {
    const form = find(formId);
    const feedback = find(formId + '-feedback');
    form.hidden = false;
    form.addEventListener('input', () => { feedback.textContent = ''; });
    form.addEventListener('change', () => { feedback.textContent = ''; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      if (formId === 'safety-sharing') {
        const result = model.sharing(data.getAll('field'), data.get('audience'), data.get('response'));
        feedback.textContent = model.passed(result)
          ? '正确。只用组别和次数给老师查看。发现误公开时，应及时限制访问并告知老师，核查影响。'
          : '检查三处。老师需要哪些字段、谁需要查看，以及误公开后怎样及时处理。';
      } else {
        const result = model.platform(data.get('evidence'), data.get('conclusion'));
        feedback.textContent = model.passed(result)
          ? '正确。权限、导出和恢复记录能帮助判断可控程度，还需持续检查安全。'
          : '再看权限、导出和恢复的证据。品牌或产地本身无法证明平台安全。';
      }
      feedback.focus();
    });
  }
})();
