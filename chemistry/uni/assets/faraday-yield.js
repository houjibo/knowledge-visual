(function () {
  'use strict';
  const get = id => document.getElementById('faraday-' + id);
  if (!get('check')) return;
  const model = window.FaradayYieldModel;
  const inputs = [get('charge'), get('mass')];
  const button = get('check');
  const feedback = get('feedback');
  const detail = get('detail');
  const scenario = () => ({current: Number(get('current').value), minutes: Number(get('minutes').value),
    efficiency: Number(get('efficiency').value)});
  function clearResult() {
    feedback.textContent = '先填写电量和沉积质量。';
    detail.hidden = true;
  }
  function update() {
    button.disabled = !model || !inputs.every(input => /^\d+(\.\d+)?$/.test(input.value.trim()));
    clearResult();
  }
  if (!model) {
    feedback.textContent = '计算模型加载失败，请刷新后重试。';
    document.querySelectorAll('.faraday-yield-grid input, .faraday-yield-grid select').forEach(input => { input.disabled = true; });
    return;
  }
  ['current', 'minutes', 'efficiency'].forEach(id => get(id).addEventListener('change', () => {
    inputs.forEach(input => { input.value = ''; });
    update();
  }));
  inputs.forEach(input => input.addEventListener('input', update));
  button.addEventListener('click', () => {
    const result = model.calculate(scenario());
    const charge = model.matches(inputs[0].value, result.charge, 0);
    const mass = model.matches(inputs[1].value, result.deposited, .005);
    feedback.textContent = charge && mass ? '计算正确。' :
      '请检查' + [!charge && '电量', !mass && '沉积质量'].filter(Boolean).join('、') + '。';
    detail.textContent = 'Q = ' + result.charge + ' C，电子为 ' + result.electrons.toFixed(4) +
      ' mol，理论质量 ' + result.ideal.toFixed(3) + ' g，给定效率下沉积 ' + result.deposited.toFixed(2) + ' g。';
    detail.hidden = false;
  });
})();
