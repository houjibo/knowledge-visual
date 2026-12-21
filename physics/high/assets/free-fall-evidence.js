(function () {
  'use strict';
  const el = id => document.getElementById('fall' + id);
  if (typeof FreeFallEvidenceModel === 'undefined') {
    el('Feedback').textContent = '模型未加载，请刷新页面重试。'; return;
  }
  function render() {
    const air = el('Mode').value === 'air';
    const records = FreeFallEvidenceModel.records(el('Mode').value);
    el('Second').hidden = !air;
    el('First').textContent = air ? '物体 A / m' : '距离 / m';
    el('Gravity').hidden = air; el('GravityLabel').hidden = air; el('Gravity').value = '';
    el('Rows').replaceChildren();
    for (const row of records) {
      const tr = document.createElement('tr');
      for (const value of [row.time.toFixed(2), ...row.distances.map(d => d.toFixed(3))]) {
        const cell = document.createElement('td'); cell.textContent = value; tr.append(cell);
      }
      if (!air) { const cell = document.createElement('td'); cell.hidden = true; tr.append(cell); }
      el('Rows').append(tr);
    }
    el('Relation').value = ''; el('Feedback').textContent = '';
  }
  el('Mode').addEventListener('change', render);
  el('Check').addEventListener('click', () => {
    const air = el('Mode').value === 'air';
    const expected = air ? 'drag' : 'square';
    if (el('Relation').value !== expected) {
      el('Feedback').textContent = '比较 0.50 s 和 1.00 s 的距离，再检查两倍时间对应的距离变化。'; return;
    }
    if (!air && (el('Gravity').value === '' || Math.abs(Number(el('Gravity').value) - 9.8) > 0.05)) {
      el('Feedback').textContent = '用 0.50 s 或 1.00 s 的记录代入 g = 2s/t²。'; return;
    }
    el('Feedback').textContent = air
      ? '正确。两物体质量相同，阻力影响不同。空气中的记录偏离理想自由落体关系。'
      : '正确。时间加倍，距离变为四倍。由 2s/t² 可估得 g = 9.8 m/s²。';
  });
  el('HistoryCheck').addEventListener('click', () => {
    el('HistoryFeedback').textContent = el('History').value === 'water'
      ? '正确。水的质量用于比较用时，斜面使运动变慢。滚球还会转动，斜面加速度不能直接当作 g。'
      : '请结合斜面、水钟与距离和时间的关系，选择有证据支持的解释。';
  });
  el('HistoryCheck').disabled = false;
  el('Fields').disabled = false;
  render();
})();
