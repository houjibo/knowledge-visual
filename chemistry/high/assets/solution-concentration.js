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

  const targetRecords = SolutionConcentration.targetRecords;
  const checkTargetAnswers = SolutionConcentration.checkTargetAnswers;
  const targetById = id => document.getElementById('target-' + id);
  const targetChooser = targetById('record');
  const targetForm = targetById('form');
  const targetFeedback = targetById('feedback');
  const targetResult = targetById('result');
  const targetFields = Object.fromEntries(['volume', 'amount', 'mass'].map(key => [key, targetById(key)]));
  const targetDrafts = Object.fromEntries(targetRecords.map(record => [record.id, {volume: '', amount: '', mass: '', checked: false}]));
  let currentTarget = targetRecords[0].id;

  function clearTargetFeedback() {
    targetFeedback.textContent = '';
    for (const field of Object.values(targetFields)) field.removeAttribute('aria-invalid');
  }

  function showTargetResult(answer) {
    const record = targetRecords.find(item => item.id === currentTarget);
    const volume = number(answer.volume);
    const amount = number(answer.amount);
    targetById('volume-calculation').textContent = 'V = ' + record.millilitres + ' mL ÷ 1000 = ' + volume + ' L（最终溶液总体积）';
    targetById('amount-calculation').textContent = 'n = c × V = ' + number(record.concentration) + ' × ' + volume + ' = ' + amount + ' mol';
    targetById('mass-calculation').textContent = 'm = n × M = ' + amount + ' × ' + record.molarMass + ' = ' + number(answer.mass) + ' g ' + record.solute;
    targetResult.hidden = false;
  }

  function showTargetRecord() {
    currentTarget = targetChooser.value;
    const record = targetRecords.find(item => item.id === currentTarget);
    const draft = targetDrafts[currentTarget];
    targetById('observation').textContent = '目标：' + number(record.concentration) + ' mol/L；最终溶液总体积：' + record.millilitres + ' mL；给定 M(' + record.solute + ') = ' + record.molarMass + ' g/mol。请填写换算后的体积、物质的量和质量。';
    for (const [key, field] of Object.entries(targetFields)) field.value = draft[key];
    clearTargetFeedback();
    targetResult.hidden = true;
    if (draft.checked) showTargetResult(checkTargetAnswers(currentTarget, draft));
  }

  for (const record of targetRecords) targetChooser.add(new Option(record.title, record.id));
  targetChooser.addEventListener('change', showTargetRecord);
  for (const [key, field] of Object.entries(targetFields)) {
    field.addEventListener('input', () => {
      targetDrafts[currentTarget][key] = field.value;
      targetDrafts[currentTarget].checked = false;
      targetResult.hidden = true;
      clearTargetFeedback();
    });
  }
  targetForm.addEventListener('submit', event => {
    event.preventDefault();
    clearTargetFeedback();
    const draft = targetDrafts[currentTarget];
    const answer = checkTargetAnswers(currentTarget, draft);
    targetResult.hidden = true;
    if (!answer.ok) {
      const field = targetFields[answer.field];
      const labels = {volume: '换算后的最终溶液体积 V', amount: '物质的量 n', mass: '溶质质量 m'};
      const hints = {
        volume: '将题目给出的毫升换算为升，1 L = 1000 mL；使用最终溶液总体积。',
        amount: '用目标浓度乘以升为单位的最终溶液总体积，核对 n = c × V。',
        mass: '用物质的量乘以题目给出的摩尔质量，核对 m = n × M。',
      };
      targetFeedback.textContent = answer.error === 'format'
        ? labels[answer.field] + '请填写正数，可用小数或分数，分母须非零。'
        : answer.error === 'empty' ? '请先填写' + labels[answer.field] + '。' : hints[answer.field];
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      return;
    }
    draft.checked = true;
    targetFeedback.textContent = '体积换算、物质的量与溶质质量相符。';
    showTargetResult(answer);
  });
  showTargetRecord();

  const volumeDeviationCases = SolutionConcentration.volumeDeviationCases;
  const checkVolumeDeviation = SolutionConcentration.checkVolumeDeviation;
  const endpointById = id => document.getElementById('endpoint-' + id);
  const endpointChooser = endpointById('record');
  const endpointForm = endpointById('form');
  const endpointFeedback = endpointById('feedback');
  const endpointResult = endpointById('result');
  const endpointFields = Object.fromEntries(['relation', 'concentration'].map(key => [key, endpointById(key)]));
  const endpointDrafts = Object.fromEntries(volumeDeviationCases.map(record => [record.id, {relation: '', concentration: '', checked: false}]));
  let currentEndpoint = volumeDeviationCases[0].id;

  function clearEndpointFeedback() {
    endpointFeedback.textContent = '';
    for (const field of Object.values(endpointFields)) field.removeAttribute('aria-invalid');
  }

  function showEndpointResult(answer) {
    const record = volumeDeviationCases.find(item => item.id === currentEndpoint);
    const relationLabels = {higher: '高于', equal: '等于', lower: '低于'};
    endpointById('calculation').textContent = 'n = ' + number(answer.amount) + ' mol；V = ' + record.actualMillilitres + ' mL ÷ 1000 = ' + number(answer.actualVolume) + ' L；c = n / V = ' + number(answer.amount) + ' ÷ ' + number(answer.actualVolume) + ' = ' + number(answer.concentration) + ' mol/L';
    endpointById('comparison').textContent = number(answer.concentration) + ' mol/L ' + relationLabels[record.relation] + '目标浓度 ' + number(answer.targetConcentration) + ' mol/L。';
    endpointResult.hidden = false;
  }

  function showEndpointRecord() {
    currentEndpoint = endpointChooser.value;
    const record = volumeDeviationCases.find(item => item.id === currentEndpoint);
    const draft = endpointDrafts[currentEndpoint];
    endpointById('observation').textContent = '实际最终总体积 ' + record.actualMillilitres + ' mL；目标总体积 ' + record.targetMillilitres + ' mL；溶质物质的量保持 ' + number(record.amount) + ' mol。请判断实际浓度相对目标值的关系，并求实际浓度。';
    for (const [key, field] of Object.entries(endpointFields)) field.value = draft[key];
    clearEndpointFeedback();
    endpointResult.hidden = true;
    if (draft.checked) showEndpointResult(checkVolumeDeviation(currentEndpoint, draft));
  }

  for (const record of volumeDeviationCases) endpointChooser.add(new Option(record.title, record.id));
  endpointChooser.addEventListener('change', showEndpointRecord);
  for (const [key, field] of Object.entries(endpointFields)) {
    field.addEventListener('input', () => {
      endpointDrafts[currentEndpoint][key] = field.value;
      endpointDrafts[currentEndpoint].checked = false;
      endpointResult.hidden = true;
      clearEndpointFeedback();
    });
  }
  endpointForm.addEventListener('submit', event => {
    event.preventDefault();
    clearEndpointFeedback();
    const draft = endpointDrafts[currentEndpoint];
    const answer = checkVolumeDeviation(currentEndpoint, draft);
    endpointResult.hidden = true;
    if (!answer.ok) {
      const field = endpointFields[answer.field];
      const labels = {relation: '浓度与目标的关系', concentration: '实际物质的量浓度'};
      const hints = {
        relation: '溶质物质的量不变时，用较小、相同或较大的溶液总体积比较 c = n / V。',
        concentration: '先将实际毫升数换算为升，再用固定的物质的量除以实际总体积。',
      };
      endpointFeedback.textContent = answer.error === 'format'
        ? labels[answer.field] + '请选择有效选项或填写正数，可用小数或分数。'
        : answer.error === 'empty' ? '请先填写' + labels[answer.field] + '。' : hints[answer.field];
      field.setAttribute('aria-invalid', 'true');
      field.focus();
      return;
    }
    draft.checked = true;
    endpointFeedback.textContent = '浓度关系和实际浓度相符。';
    showEndpointResult(answer);
  });
  showEndpointRecord();
})();
