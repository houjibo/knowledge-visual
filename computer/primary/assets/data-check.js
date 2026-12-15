(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const model = window.DataCheckModel;
  const form = byId('data-check-form');
  const next = byId('data-check-next');
  const feedback = byId('data-check-feedback');
  const conclusion = byId('data-check-conclusion');
  let round = 0;
  if (!model) {
    byId('data-check-status').textContent = '校验模型未加载，请刷新页面后重试。';
    return;
  }

  function showRound() {
    form.reset();
    for (const field of form.elements) field.disabled = false;
    feedback.textContent = '';
    next.hidden = true;
    conclusion.hidden = true;
    byId('data-check-round').textContent = '第 ' + (round + 1) + ' 轮，共 ' + model.rounds.length + ' 轮';
    byId('data-check-packet').textContent = model.rounds[round].received;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const digit = byId('data-check-digit').value;
    const validity = form.elements.validity.value;
    if (!/^\d$/.test(digit) || !validity) {
      feedback.textContent = '请填写一位数字，并选择是否通过。';
    } else if (!model.checkAnswer(model.rounds[round].received, digit, validity)) {
      feedback.textContent = '再把收到的前三位相加，补到整十，再与最后一位比较。';
    } else {
      const task = model.rounds[round];
      feedback.textContent = '原记录 ' + task.original + '，收到 ' + task.received + '。' + task.explanation;
      for (const field of form.elements) field.disabled = true;
      next.textContent = round === model.rounds.length - 1 ? '解释校验的局限' : '下一轮';
      next.hidden = false;
    }
    feedback.focus();
  });

  next.addEventListener('click', () => {
    if (next.hidden) return;
    if (round < model.rounds.length - 1) {
      round++;
      showRound();
      byId('data-check-round').focus();
    } else {
      next.hidden = true;
      conclusion.hidden = false;
      byId('data-check-conclusion-title').focus();
    }
  });

  byId('data-check-conclusion-form').addEventListener('change', () => {
    byId('data-check-conclusion-feedback').textContent = '';
  });

  byId('data-check-conclusion-form').addEventListener('submit', event => {
    event.preventDefault();
    const answer = event.currentTarget.elements.conclusion.value;
    byId('data-check-conclusion-feedback').textContent = answer === 'limited'
      ? '正确。通过只表示符合这条求和规则，交换数字或重新计算校验位仍可能通过。'
      : '想一想第二轮交换数字后，为什么仍能通过。';
    byId('data-check-conclusion-feedback').focus();
  });

  byId('data-check-reset').addEventListener('click', () => {
    round = 0;
    byId('data-check-conclusion-form').reset();
    byId('data-check-conclusion-feedback').textContent = '';
    showRound();
    byId('data-check-round').focus();
  });

  showRound();
  byId('data-check-status').hidden = true;
  byId('data-check-interaction').hidden = false;
})();
