(function () {
  'use strict';
  const model = globalThis.KVLibraryAgentModel;
  const get = id => document.getElementById('library-' + id);
  const policy = get('policy'), choices = get('choices'), episode = get('episode');
  const run = get('run'), evaluate = get('evaluate'), reset = get('reset');
  const feedback = get('feedback'), trace = get('trace');
  if (!model || !policy || !choices || !episode || !run || !evaluate || !reset || !feedback || !trace) return;
  function option(value, label) {
    const item = document.createElement('option');
    item.value = value;
    item.textContent = label;
    return item;
  }
  function labelFor(items, id) {
    return items.find(item => item.id === id).label;
  }
  function selectedPolicy() {
    return Object.fromEntries(model.states.map(state => [state.id, get('state-' + state.id).value]));
  }
  function ready() {
    const complete = Object.values(selectedPolicy()).every(Boolean);
    run.disabled = evaluate.disabled = !complete;
  }
  function clear() {
    trace.replaceChildren();
    feedback.textContent = '设置已更新，请运行或评估。';
  }
  function line(text) {
    const item = document.createElement('li');
    item.textContent = text;
    trace.append(item);
  }
  for (const state of model.states) {
    const label = document.createElement('label');
    label.textContent = state.label + ' ';
    const select = document.createElement('select');
    select.id = 'library-state-' + state.id;
    select.append(option('', '请选择动作'), ...model.actions.map(action => option(action.id, action.label)));
    label.append(select);
    const row = document.createElement('p');
    row.append(label);
    choices.append(row);
    select.addEventListener('change', () => { clear(); ready(); });
  }
  episode.append(...model.episodes.map(item => option(item.id, item.request)));
  episode.addEventListener('change', clear);
  run.addEventListener('click', () => {
    const result = model.runEpisode(episode.value, selectedPolicy());
    trace.replaceChildren();
    line('读取请求：' + result.request);
    line('查询目录：' + labelFor(model.states, result.state));
    line('采取动作：' + labelFor(model.actions, result.action));
    feedback.textContent = result.success ? '动作符合当前状态。' : '动作与当前状态不匹配。建议：' + labelFor(model.actions, result.expected) + '。';
  });
  evaluate.addEventListener('click', () => {
    const result = model.evaluate(selectedPolicy());
    trace.replaceChildren();
    for (const row of result.results) {
      line(row.request + ' · ' + labelFor(model.states, row.state) + ' · ' +
        labelFor(model.actions, row.action) + ' · ' + (row.success ? '匹配' : '建议：' + labelFor(model.actions, row.expected)));
    }
    feedback.textContent = '六个请求中 ' + result.successes + ' 个动作匹配。可修改规则后再次评估。';
  });
  reset.addEventListener('click', () => {
    for (const state of model.states) get('state-' + state.id).value = '';
    episode.selectedIndex = 0;
    clear();
    ready();
    feedback.textContent = '已重置设置。';
  });
  policy.disabled = false;
  episode.disabled = reset.disabled = false;
  ready();
})();
