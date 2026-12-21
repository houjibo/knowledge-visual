(function () {
  'use strict';
  const model = LiquidDensityModel;
  const el = id => document.getElementById('liquid' + id);
  if (!el('DensityLab')) return;
  const svgNS = 'http://www.w3.org/2000/svg';
  for (let mark = 0; mark <= 60; mark++) {
    const y = 162 - 2.4 * mark, line = document.createElementNS(svgNS, 'line');
    for (const [key, value] of Object.entries({x1: 78, y1: y, x2: mark % 10 === 0 ? 98 : 89, y2: y})) line.setAttribute(key, value);
    el('Ticks').appendChild(line);
    if (mark % 10 === 0) {
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('x', 103); label.setAttribute('y', y + 3);
      label.setAttribute('stroke', 'none'); label.textContent = String(mark); el('Ticks').appendChild(label);
    }
  }
  let index = 0, phase = 'empty';
  const feedback = message => { el('Feedback').textContent = message; };
  function render() {
    const s = model.calculate(index);
    const filled = phase === 'filled' || phase === 'calculate' || phase === 'done';
    el('Sample').textContent = s.name + ' · ' + (filled ? '同一容器已装液。' : '先称空容器。');
    el('Scale').textContent = (filled ? s.filled : s.empty).toFixed(1) + ' g';
    el('Level').toggleAttribute('hidden', !filled);
    const y = 162 - 2.4 * s.volume;
    el('Level').setAttribute('d', 'M22 ' + (y - 3) + ' Q49 ' + (y + 3) + ' 76 ' + (y - 3) + ' V161 H22 Z');
    const major = Math.floor(s.volume / 10) * 10, offset = s.volume - major;
    el('Mark').textContent = filled ? '量筒 0–60 mL，每格 1 mL。凹液面最低处' +
      (offset ? '在 ' + major + ' mL 刻线上方第 ' + offset + ' 格。' : '与 ' + major + ' mL 刻线重合。') : '容器内无液体。';
    el('Empty').disabled = phase !== 'empty';
    el('RecordEmpty').disabled = phase !== 'empty';
    el('FilledStep').hidden = phase === 'empty';
    el('Fill').disabled = phase !== 'tared';
    el('FilledFields').hidden = !filled;
    for (const id of ['Filled', 'Volume', 'RecordFilled']) el(id).disabled = phase !== 'filled';
    el('Calculation').hidden = phase !== 'calculate' && phase !== 'done';
    for (const id of ['Mass', 'Density', 'Error', 'Check']) el(id).disabled = phase !== 'calculate';
    el('Next').hidden = phase !== 'done';
  }
  function valid(id, value) { return model.matches(el(id).value, value); }
  el('RecordEmpty').addEventListener('click', () => {
    if (phase !== 'empty') return;
    if (!valid('Empty', model.calculate(index).empty)) return feedback('重读空载天平，保留到 0.1 g。');
    phase = 'tared'; feedback('已记录空容器质量。'); render(); el('Fill').focus();
  });
  el('Fill').addEventListener('click', () => {
    if (phase !== 'tared') return;
    phase = 'filled'; feedback('读取总质量和液面刻度。'); render(); el('Filled').focus();
  });
  el('RecordFilled').addEventListener('click', () => {
    if (phase !== 'filled') return;
    const s = model.calculate(index);
    if (!valid('Filled', s.filled) || !valid('Volume', s.volume)) return feedback('核对天平示数和凹液面最低处的刻度。');
    phase = 'calculate'; feedback('用两次质量的差求液体质量。'); render(); el('Mass').focus();
  });
  el('Check').addEventListener('click', () => {
    if (phase !== 'calculate') return;
    const s = model.calculate(index);
    if (!valid('Mass', s.mass)) return feedback('总质量要减去空容器质量。');
    if (!valid('Density', s.density)) return feedback('用液体质量除以液体体积。');
    if (el('Error').value !== 'high') return feedback('把容器算进去会使分子偏大。');
    phase = 'done';
    const record = document.createElement('li');
    record.textContent = s.name + ' · ' + s.filled.toFixed(1) + ' − ' + s.empty.toFixed(1) + ' = ' +
      s.mass.toFixed(1) + ' g；' + s.volume + ' mL；密度 ' + s.density.toFixed(2) + ' g/cm³。';
    el('History').appendChild(record);
    feedback('记录正确。'); render(); el('Next').focus();
  });
  el('Next').addEventListener('click', () => {
    if (phase !== 'done') return;
    index = (index + 1) % model.count; phase = 'empty';
    for (const id of ['Empty', 'Filled', 'Volume', 'Mass', 'Density', 'Error']) el(id).value = '';
    feedback(''); render(); el('Empty').focus();
  });
  render();
})();
