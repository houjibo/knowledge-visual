(function () {
  'use strict';
  const {records, checkAnswers} = SolutionConcentration;
  const byId = id => document.getElementById('concentration-' + id);
  const chooser = byId('record');
  const form = byId('form');
  const feedback = byId('feedback');
  const result = byId('result');
  const fields = Object.fromEntries(['meaning', 'amount', 'volume', 'concentration'].map(key => [key, byId(key)]));
  const drafts = Object.fromEntries(records.map(record => [record.id, {meaning: '', amount: '', volume: '', concentration: '', checked: false}]));
  let current = records[0].id;
  const number = value => String(Number(value.toFixed(6)));

  function clearFeedback() {
    feedback.textContent = '';
    for (const field of Object.values(fields)) field.removeAttribute('aria-invalid');
  }

  function showResult(answer) {
    const record = records.find(item => item.id === current);
    byId('amount-calculation').textContent = 'n = m / M = ' + record.mass + ' ÷ ' + record.molarMass + ' = ' + number(answer.amount) + ' mol';
    byId('volume-calculation').textContent = 'V = ' + record.millilitres + ' mL = ' + number(answer.volume) + ' L';
    byId('concentration-calculation').textContent = 'c = n / V = ' + number(answer.amount) + ' ÷ ' + number(answer.volume) + ' = ' + number(answer.concentration) + ' mol/L';
    byId('volume-fill').style.width = (answer.volume * 100) + '%';
    byId('volume-picture').setAttribute('aria-label', '0到1升的体积刻度，已配好的溶液占' + number(answer.volume) + '升，其中含' + number(answer.amount) + '摩尔溶质。');
    byId('volume-caption').textContent = number(answer.volume) + ' L 溶液中含 ' + number(answer.amount) + ' mol ' + record.solute;
    byId('interpretation').textContent = 'V 是已配好溶液的总体积。按相同浓度取 1 L 溶液，其中含 ' + number(answer.concentration) + ' mol ' + record.solute + '。';
    result.hidden = false;
  }

  function showRecord() {
    current = chooser.value;
    const record = records.find(item => item.id === current);
    const draft = drafts[current];
    byId('observation').textContent = '练习给定的' + record.title + '中含 ' + record.mass + ' g ' + record.solute + '，溶液总体积为 ' + record.millilitres + ' mL。本题采用 M = ' + record.molarMass + ' g/mol。';
    for (const [key, field] of Object.entries(fields)) field.value = draft[key];
    clearFeedback();
    result.hidden = true;
    if (draft.checked) showResult(checkAnswers(current, draft));
  }

  for (const record of records) chooser.add(new Option(record.title, record.id));
  chooser.addEventListener('change', showRecord);
  for (const [key, field] of Object.entries(fields)) {
    field.addEventListener('input', () => {
      drafts[current][key] = field.value;
      drafts[current].checked = false;
      result.hidden = true;
      clearFeedback();
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearFeedback();
    const draft = drafts[current];
    const answer = checkAnswers(current, draft);
    result.hidden = true;
    if (!answer.ok) {
      const field = fields[answer.field];
      const labels = {amount: '物质的量 n', volume: '换算后的体积 V', concentration: '浓度 c'};
      const hints = {
        meaning: '记录中的 V 表示已配好溶液的总体积。请重新判断所用体积。',
        amount: '用记录的质量除以摩尔质量，核对 n = m / M。',
        volume: '先将记录中的毫升换算为升，1 L = 1000 mL。',
        concentration: '用已求出的物质的量除以升为单位的总体积，核对 c = n / V。',
      };
      feedback.textContent = answer.error === 'format'
        ? labels[answer.field] + '请填写正数，可用小数或分数，分母须非零。'
        : answer.error === 'empty' ? '请先填写' + labels[answer.field] + '。' : hints[answer.field];
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      return;
    }
    draft.checked = true;
    feedback.textContent = '体积含义、单位换算与浓度相符。';
    showResult(answer);
  });
  showRecord();
})();
