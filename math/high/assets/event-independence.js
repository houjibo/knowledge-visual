(function () {
  'use strict';
  const el = id => document.getElementById('event' + id);
  if (typeof EventIndependenceModel === 'undefined') {
    el('Feedback').textContent = '实验模型未加载，无法核对。请刷新页面重试。';
    return;
  }
  const model = EventIndependenceModel;
  let current;
  function render() {
    current = model.calculate(Number(el('Case').value));
    el('Definition').textContent = 'A：' + current.labelA + '。B：' + current.labelB + '。';
    el('Grid').replaceChildren();
    current.cells.forEach((row, i) => {
      const tr = document.createElement('tr'), th = document.createElement('th');
      th.scope = 'row'; th.textContent = current.balls[i]; tr.appendChild(th);
      row.forEach(cell => {
        const td = document.createElement('td');
        td.textContent = cell ? '(' + cell.first + '，' + cell.second + ')' : '—';
        tr.appendChild(td);
      });
      el('Grid').appendChild(tr);
    });
    for (const id of ['Total', 'A', 'B', 'Both', 'Joint', 'Product', 'Independent', 'Exclusive']) el(id).value = '';
    el('Feedback').textContent = '';
    el('Fields').disabled = false;
  }
  el('Case').addEventListener('change', render);
  el('Check').addEventListener('click', () => {
    for (const [id, expected] of [['Total',current.total], ['A',current.aCount], ['B',current.bCount], ['Both',current.bothCount]]) {
      if (!model.matchesFraction(el(id).value, expected, 1)) {
        el('Feedback').textContent = '重数表中的样本点。A 与 B 同时发生要求同一个有序结果满足两个条件。';
        return;
      }
    }
    if (!model.matchesFraction(el('Joint').value, current.bothCount, current.total)) {
      el('Feedback').textContent = '交集概率等于同时满足 A、B 的点数除以总点数。'; return;
    }
    if (!model.matchesFraction(el('Product').value, current.aCount * current.bCount, current.total ** 2)) {
      el('Feedback').textContent = '分别求 P(A)、P(B)，再将两者相乘。'; return;
    }
    if (el('Independent').value !== (current.independent ? 'yes' : 'no')) {
      el('Feedback').textContent = '比较 P(A∩B) 与 P(A)P(B) 是否相等。'; return;
    }
    if (el('Exclusive').value !== (current.exclusive ? 'yes' : 'no')) {
      el('Feedback').textContent = '互斥要求没有同时满足 A、B 的样本点。'; return;
    }
    el('Feedback').textContent = current.independent ? '正确。交集概率等于概率乘积，两个事件独立。' :
      current.exclusive ? '正确。交集为空，两事件互斥；本例两事件概率均为正，因此不独立。' :
      '正确。交集概率与概率乘积不同，两个事件不独立。';
  });
  render();
})();
