(function () {
  'use strict';
  const el = id => document.getElementById('pulley' + id);
  if (typeof PulleyConstraintModel === 'undefined') {
    el('Feedback').textContent = '模型未加载，请刷新页面重试。'; return;
  }
  function draw() {
    const d = Number(el('Shift').value);
    const { delta1 } = PulleyConstraintModel.displacement(d);
    const b = 145 + d, top1 = 205 + delta1;
    el('Rope').setAttribute('d', 'M80 ' + top1 + ' V55 A20 20 0 0 1 120 55 V' + b +
      ' A20 20 0 0 0 160 ' + b + ' V20');
    el('Moving').setAttribute('transform', 'translate(0 ' + d + ')');
    el('Block1').setAttribute('transform', 'translate(0 ' + delta1 + ')');
    el('ShiftValue').textContent = d + ' cm';
  }
  function reset() {
    el('Force').value = ''; el('Constraint').value = ''; el('Acceleration').value = '';
    el('Feedback').textContent = '';
  }
  el('Shift').addEventListener('input', draw);
  el('Mass1').addEventListener('change', reset); el('Mass2').addEventListener('change', reset);
  el('Check').addEventListener('click', () => {
    const r = PulleyConstraintModel.solve(Number(el('Mass1').value), Number(el('Mass2').value));
    if (el('Force').value !== '2T' || el('Constraint').value !== 'minus2') {
      el('Feedback').textContent = '观察动滑轮两侧的绳段，检查合力和绳长变化。'; return;
    }
    if (el('Acceleration').value === '' || Math.abs(Number(el('Acceleration').value) - r.a2) > 0.015) {
      el('Feedback').textContent = '取向下为正，联立 m₁g − T = m₁a₁ 与 m₂g − 2T = m₂a₂。'; return;
    }
    el('Feedback').textContent = '正确。a₂ = ' + r.a2.toFixed(2) + ' m/s²，a₁ = ' + r.a1.toFixed(2) +
      ' m/s²，T = ' + r.tension.toFixed(2) + ' N。负加速度表示向上。';
  });
  el('Fields').disabled = false; draw();
})();
