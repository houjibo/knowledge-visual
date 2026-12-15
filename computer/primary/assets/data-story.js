(function () {
  'use strict';
  const panel = document.querySelector('.story-panel');
  if (!panel) return;
  const model = window.DataStoryModel;
  if (!model) {
    panel.querySelector('#story-status').textContent = '数据模型未加载，请刷新后重试。';
    panel.querySelector('#story-count-form').hidden = true;
    return;
  }
  const find = id => panel.querySelector('#' + id);
  find('story-status').textContent = '';
  find('story-count-form').hidden = false;
  const records = find('story-records'), counts = find('story-counts');
  for (const day of model.records) {
    const item = document.createElement('li');
    item.textContent = model.days[day];
    records.append(item);
  }
  for (const [index, day] of model.days.entries()) {
    const label = document.createElement('label');
    label.textContent = day;
    const input = document.createElement('input');
    input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'off';
    input.id = 'story-count-' + index;
    label.append(input); counts.append(label);
  }
  function draw() {
    const bars = find('story-bars');
    bars.replaceChildren();
    const values = model.tally(model.records), max = Math.max(...values);
    for (const [index, day] of model.days.entries()) {
      const row = document.createElement('div'); row.className = 'story-bar-row';
      const name = document.createElement('span'); name.textContent = day;
      const track = document.createElement('div'); track.className = 'story-track'; track.setAttribute('aria-hidden', 'true');
      const bar = document.createElement('div'); bar.className = 'story-bar';
      bar.style.width = (100 * values[index] / max) + '%'; track.append(bar);
      const value = document.createElement('span'); value.textContent = values[index] + ' 本';
      row.append(name, track, value); bars.append(row);
    }
    const axis = document.createElement('div'); axis.className = 'story-axis'; axis.setAttribute('aria-hidden', 'true');
    for (let i = 0; i <= max; i++) {
      const tick = document.createElement('span'); tick.textContent = i; axis.append(tick);
    }
    bars.append(axis);
  }
  find('story-count-form').addEventListener('input', () => {
    find('story-result').hidden = true;
    find('story-count-feedback').textContent = '';
    find('story-claim-form').reset(); find('story-claim-feedback').textContent = '';
  });
  find('story-count-form').addEventListener('submit', event => {
    event.preventDefault();
    const values = model.days.map((_, i) => find('story-count-' + i).value);
    const ok = model.checkCounts(values);
    find('story-result').hidden = !ok;
    find('story-count-feedback').textContent = ok
      ? '整理正确。图表用相同刻度展示每天的本数。'
      : '再按星期逐条数一遍，检查有没有漏数或重复。';
    if (ok) draw();
    find('story-count-feedback').focus();
  });
  find('story-claim-form').addEventListener('input', () => { find('story-claim-feedback').textContent = ''; });
  find('story-claim-form').addEventListener('submit', event => {
    event.preventDefault();
    const ok = model.checkStory(find('story-difference').value, find('story-claim').value);
    find('story-claim-feedback').textContent = ok
      ? '正确。周三 5 本，周五 1 本，相差 4 本。这些记录没有说明天气，也不能保证以后每天的情况。'
      : '比较图中周三和周五的本数。记录只描述这一周，不能据此判断天气或保证未来。';
    find('story-claim-feedback').focus();
  });
})();
