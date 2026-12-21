(function () {
  'use strict';
  const el = id => document.getElementById('order' + id);
  if (typeof NumberOrderingModel === 'undefined') {
    el('Feedback').textContent = '排序模型未加载，请刷新页面重试。'; return;
  }
  const model = NumberOrderingModel;
  let current, chosen = [];
  function renderAnswer() {
    el('Answer').textContent = chosen.length ? chosen.map(i => current.numbers[i]).join(' → ') : '尚未选择';
    [...el('Cards').children].forEach((button,i) => { button.disabled = chosen.includes(i); });
    el('Undo').disabled = el('Reset').disabled = chosen.length === 0;
  }
  function reset() {
    chosen = []; el('Sign').value = ''; el('Reason').value = ''; el('Feedback').textContent = ''; renderAnswer();
  }
  function load() {
    current = model.get(Number(el('Set').value));
    el('Cards').replaceChildren();
    current.numbers.forEach((n,i) => {
      const button = document.createElement('button'); button.type = 'button'; button.textContent = String(n);
      button.addEventListener('click', event => {
        chosen.push(i); el('Feedback').textContent = ''; renderAnswer();
        if (event.detail === 0) {
          const next = [...el('Cards').children].find(card => !card.disabled);
          (next || el('Sign')).focus();
        }
      });
      el('Cards').appendChild(button);
    });
    el('Pair').textContent = 'A = ' + current.pair[0] + '，B = ' + current.pair[1] + '。';
    el('Fields').disabled = false; reset();
  }
  el('Set').addEventListener('change', load);
  el('Direction').addEventListener('change', reset);
  el('Undo').addEventListener('click', () => { chosen.pop(); el('Feedback').textContent = ''; renderAnswer(); });
  el('Reset').addEventListener('click', reset);
  el('Check').addEventListener('click', () => {
    const target = model.sorted(current.numbers, el('Direction').value);
    if (chosen.length !== target.length) { el('Feedback').textContent = '请先选完四张卡片。'; return; }
    if (chosen.some((index,i) => current.numbers[index] !== target[i])) {
      el('Feedback').textContent = '顺序还不对。可以撤回或重新排序。'; return;
    }
    if (el('Sign').value !== current.sign) { el('Feedback').textContent = '再比较 A 和 B 的大小。'; return; }
    if (el('Reason').value !== current.reason) {
      el('Feedback').textContent = '先看位数。位数相同，再从最高位寻找第一个不同的数位。'; return;
    }
    el('Feedback').textContent = '正确。排序、关系符号和数位理由都已核对。';
  });
  load();
})();
