(function () {
  'use strict';

  const Model = window.HighChemistrySolutionPreparation;
  const byId = id => document.getElementById(id);
  const form = byId('preparation-form');
  const routeSelect = byId('preparation-route');
  const orderList = byId('preparation-order-list');
  const operationsList = byId('preparation-operations-list');
  const deviationsList = byId('preparation-deviations-list');
  const feedback = byId('preparation-feedback');
  const result = byId('preparation-result');
  const resultSummary = byId('preparation-record-summary');
  const routes = Model.getRoutes();
  let activeRouteId = routes[0].id;

  function emptyDraft(route) {
    return {
      flask: '',
      quantity: '',
      volumeMeaning: '',
      order: Array(route.steps.length).fill(''),
      operations: Object.fromEntries(route.operations.map(item => [item.id, ''])),
      deviations: Object.fromEntries(route.deviations.map(item => [item.id, ''])),
      record: {amount: '', concentration: ''},
    };
  }

  const drafts = Object.fromEntries(routes.map(route => [route.id, emptyDraft(route)]));

  function appendOption(select, value, label) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    select.appendChild(option);
  }

  function makeSelect(id, description, options, selected = '') {
    const select = document.createElement('select');
    select.id = id;
    select.setAttribute('aria-describedby', 'preparation-feedback');
    select.setAttribute('aria-label', description);
    appendOption(select, '', '请选择');
    for (const option of options) appendOption(select, option.value, option.label);
    select.value = selected;
    return select;
  }

  function renderRoute(routeId) {
    const route = Model.getRoute(routeId);
    const draft = drafts[routeId];
    activeRouteId = routeId;

    byId('preparation-route-prompt').textContent = routeId === 'solid'
      ? '目标：用固体 NaCl 配制 100 mL、1.00 mol/L 溶液。NaCl 的摩尔质量按 58.5 g/mol 计算；请先求目标质量。'
      : '目标：用 1.00 mol/L NaCl 储备液配制 100 mL、0.50 mol/L 溶液；先求转入容量瓶的总体积，另取少量储备液供吸量管润洗并弃去。';
    byId('preparation-quantity-label').firstChild.textContent = route.quantityLabel + ' ';
    byId('preparation-quantity').value = draft.quantity;
    byId('preparation-quantity').setAttribute('aria-label', route.quantityLabel);
    byId('preparation-flask').value = draft.flask;
    byId('preparation-volume-meaning').value = draft.volumeMeaning;

    orderList.replaceChildren();
    route.steps.forEach((step, position) => {
      const row = document.createElement('div');
      row.className = 'prep-order-row';
      const label = document.createElement('label');
      const selectId = 'preparation-order-' + (position + 1);
      label.htmlFor = selectId;
      label.textContent = '第 ' + (position + 1) + ' 步';
      const select = makeSelect(selectId, '第 ' + (position + 1) + ' 步的操作', route.steps.map(item => ({value: item.id, label: item.label})), draft.order[position] || '');
      label.appendChild(select);
      row.appendChild(label);
      orderList.appendChild(row);
    });

    operationsList.replaceChildren();
    for (const operation of route.operations) {
      const label = document.createElement('label');
      label.className = 'prep-question';
      const prompt = document.createElement('span');
      prompt.textContent = operation.label;
      const selected = draft.operations[operation.id] || '';
      const select = makeSelect('preparation-operation-' + operation.id, operation.label, operation.options, selected);
      label.appendChild(prompt);
      if (operation.hint) {
        const hint = document.createElement('span');
        hint.className = 'prep-question-hint';
        hint.textContent = operation.hint;
        label.appendChild(hint);
      }
      label.appendChild(select);
      operationsList.appendChild(label);
    }

    deviationsList.replaceChildren();
    const directionOptions = [
      {value: 'lower', label: '低于目标浓度'},
      {value: 'higher', label: '高于目标浓度'},
    ];
    for (const deviation of route.deviations) {
      const label = document.createElement('label');
      label.className = 'prep-question';
      const prompt = document.createElement('span');
      prompt.textContent = deviation.label;
      const select = makeSelect('preparation-deviation-' + deviation.id, deviation.label + '时的浓度方向', directionOptions, draft.deviations[deviation.id] || '');
      label.append(prompt, select);
      deviationsList.appendChild(label);
    }

    byId('preparation-record-observation').textContent = routeId === 'solid'
      ? '模拟记录：电子天平示值 5.85 g；容量瓶标称体积 100 mL；情景预设为 NaCl 完全溶解、定量转移并准确到线。'
      : '模拟记录：1.00 mol/L 储备液量取两次各 25.0 mL；容量瓶标称体积 100 mL；情景预设为两份溶液全部转移并准确到线。';
    byId('preparation-amount').value = draft.record.amount;
    byId('preparation-concentration').value = draft.record.concentration;
    clearFeedback();
  }

  function captureDraft(routeId = activeRouteId) {
    const route = Model.getRoute(routeId);
    if (!route || routeId !== activeRouteId) return;
    const draft = drafts[routeId];
    draft.flask = byId('preparation-flask').value;
    draft.quantity = byId('preparation-quantity').value;
    draft.volumeMeaning = byId('preparation-volume-meaning').value;
    draft.order = Array.from(orderList.querySelectorAll('select'), select => select.value);
    draft.operations = Object.fromEntries(route.operations.map(item => [item.id, byId('preparation-operation-' + item.id).value]));
    draft.deviations = Object.fromEntries(route.deviations.map(item => [item.id, byId('preparation-deviation-' + item.id).value]));
    draft.record = {
      amount: byId('preparation-amount').value,
      concentration: byId('preparation-concentration').value,
    };
  }

  function clearFeedback() {
    result.hidden = true;
    resultSummary.replaceChildren();
    for (const control of form.querySelectorAll('[aria-invalid="true"]')) control.removeAttribute('aria-invalid');
    feedback.textContent = '完成各项输入后检查；错误字段可修订。';
  }

  function textForFailure(route, answer) {
    if (answer.field === 'flask') return '请选择 100 mL 容量瓶作为最终定容器材。';
    if (answer.field === 'quantity') {
      if (answer.error === 'empty') return '请填写本路线的目标用量。';
      if (answer.error === 'format') return '请填写有效的正数用量。';
      return '目标用量与本路线不符；请根据目标浓度、最终体积和储备液浓度或摩尔质量重新计算。';
    }
    if (answer.field === 'volumeMeaning') return '100 mL 指最终配好的溶液总体积，不是加入水的体积。';
    if (answer.field.startsWith('order-')) {
      const position = answer.position ?? (Number(answer.field.split('-').at(-1)) - 1);
      if (answer.error === 'duplicate') return '第 ' + (position + 1) + ' 步重复使用了其他位置的操作；每项操作只能出现一次。';
      if (answer.error === 'empty' || answer.error === 'missing') return '请为第 ' + (position + 1) + ' 步选择操作。';
      if (answer.error === 'incorrect') {
        const expected = route.steps.find(step => step.id === answer.expected)?.label || '';
        const actual = route.steps.find(step => step.id === answer.actual)?.label || '';
        return '第 ' + (position + 1) + ' 步顺序不符：应为“' + expected + '”，当前选择“' + actual + '”。';
      }
      return '请按本路线列出的操作完整排序。';
    }
    if (answer.field.startsWith('operation-')) {
      const operationId = answer.field.slice('operation-'.length);
      const operation = route.operations.find(item => item.id === operationId);
      if (answer.error === 'empty' || answer.error === 'missing') return '请判断“' + (operation?.label || '关键操作') + '”。';
      return answer.reason || '请修订这项关键操作。';
    }
    if (answer.field.startsWith('deviation-')) {
      const deviationId = answer.field.slice('deviation-'.length);
      const deviation = route.deviations.find(item => item.id === deviationId);
      if (answer.error === 'empty' || answer.error === 'missing') return '请判断偏差“' + (deviation?.label || '') + '”对浓度的影响方向。';
      return answer.reason || '请根据溶质量和最终体积的变化重新判断浓度方向。';
    }
    if (answer.field === 'amount') {
      if (answer.error === 'empty') return '请填写由模拟记录计算的物质的量。';
      if (answer.error === 'format') return '物质的量需为有效正数。';
      return route.id === 'solid' ? '按 n = m / M，5.85 g ÷ 58.5 g/mol = 0.100 mol。' : '按 n = c × V，1.00 mol/L × 0.0500 L = 0.0500 mol。';
    }
    if (answer.field === 'concentration') {
      if (answer.error === 'empty') return '请填写由物质的量和 0.100 L 最终总体积计算出的名义浓度。';
      if (answer.error === 'format') return '浓度需为有效正数。';
      return '按 c = n / V，使用已记录的物质的量除以 0.100 L 最终溶液体积。';
    }
    return '请检查当前记录并修订。';
  }

  function focusFailure(field) {
    const aliases = {volumeMeaning: 'preparation-volume-meaning'};
    const direct = byId(aliases[field] || 'preparation-' + field);
    const control = direct || form.querySelector('[aria-invalid="true"]');
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      control.focus();
    }
  }

  function appendSummaryLine(label, value) {
    const paragraph = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = label + '：';
    paragraph.append(strong, document.createTextNode(value));
    resultSummary.appendChild(paragraph);
  }

  function showResult(answer) {
    const route = Model.getRoute(answer.routeId);
    const record = answer.record;
    appendSummaryLine('配液路线', answer.title);
    appendSummaryLine('目标', answer.targetConcentration.toFixed(2) + ' mol/L，最终总体积 ' + answer.targetMillilitres + ' mL');
    appendSummaryLine('器材', answer.apparatus);
    appendSummaryLine(route.recordLabel, record.quantity.toFixed(route.id === 'solid' ? 2 : 1) + ' ' + record.quantityUnit);
    appendSummaryLine('模拟观察', route.id === 'solid' ? 'NaCl 已溶解，洗液已合并，液面在刻度线' : '另取润洗液已弃去，两份量取液均已转入，液面在刻度线');
    appendSummaryLine('物质的量计算', answer.quantityCalculation);
    appendSummaryLine('名义浓度计算', answer.concentrationCalculation);
    appendSummaryLine('边界', answer.boundary);
    result.hidden = false;
  }

  for (const route of routes) appendOption(routeSelect, route.id, route.title);
  routeSelect.value = activeRouteId;
  renderRoute(activeRouteId);

  routeSelect.addEventListener('change', () => {
    captureDraft(activeRouteId);
    result.hidden = true;
    renderRoute(routeSelect.value);
  });

  form.addEventListener('input', () => {
    captureDraft();
    clearFeedback();
    feedback.textContent = '答案已修改；请重新核对。';
  });
  form.addEventListener('change', () => {
    if (document.activeElement === routeSelect) return;
    captureDraft();
    clearFeedback();
    feedback.textContent = '答案已修改；请重新核对。';
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    captureDraft();
    clearFeedback();
    const draft = drafts[activeRouteId];
    const answer = Model.checkPreparation(activeRouteId, draft);
    if (!answer.ok) {
      feedback.textContent = textForFailure(Model.getRoute(activeRouteId), answer);
      focusFailure(answer.field);
      return;
    }
    feedback.textContent = '操作、偏差判断和模拟记录均与本案例一致；记录摘要已生成。';
    showResult(answer);
  });
})();
