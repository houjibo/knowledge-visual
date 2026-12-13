(function () {
  'use strict';
  const model = window.NoiseControlModel, form = document.getElementById('noise-form');
  if (!form || !model) return;
  let state = model.newRound(), active = model.scenarios[0].id;
  const byId = id => document.getElementById('noise-' + id);
  const labels = {effect: '主要影响', measure: '针对性措施', stage: '作用位置', evidence: '能够作出的结论'};
  const name = (field, id) => model.choices[field].find(o => o.id === id)?.text || '未选择';
  const el = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
  for (const s of model.scenarios) {
    const b = el('button', s.title); b.type = 'button'; b.dataset.noiseScene = s.id;
    b.addEventListener('click', () => { active = s.id; render(); }); byId('situations').append(b);
  }
  for (const field of ['effect', 'measure', 'evidence']) {
    for (const item of model.choices[field]) {
      const label = el('label'), input = el('input'); input.type = 'radio'; input.name = 'noise-' + field; input.value = item.id; label.className = 'noise-choice';
      input.addEventListener('change', () => { state = model.edit(state, active, field, input.value); render(); });
      label.append(input, el('span', item.text)); byId(field).append(label);
    }
  }
  for (const item of model.choices.stage) {
    const label = el('label'), input = el('input'); input.type = 'radio'; input.name = 'noise-stage'; input.value = item.id;
    input.addEventListener('change', () => { state = model.edit(state, active, 'stage', input.value); render(); });
    label.append(input, el('strong', item.text), el('span', item.detail)); byId('diagram').append(label);
  }
  function describe(record) {
    return model.fields.map(k => labels[k] + '：' + name(k, record.selection[k])).join('；');
  }
  function render() {
    const s = model.scenarios.find(s => s.id === active), entry = state.entries[active];
    byId('title').textContent = s.title; byId('context').textContent = s.context;
    document.querySelectorAll('[data-noise-scene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.noiseScene === active)));
    for (const field of ['effect', 'measure', 'evidence']) { byId(field).querySelectorAll('input').forEach(i => { i.checked = i.value === entry.selection[field]; i.closest('label').classList.toggle('selected', i.checked); }); byId(field + '-selection').textContent = '已选：' + name(field, entry.selection[field]); }
    byId('diagram').querySelectorAll('input').forEach(i => { i.checked = i.value === entry.selection.stage; i.closest('label').classList.toggle('selected', i.checked); });
    const result = entry.current; byId('feedback').replaceChildren();
    if (!result) byId('feedback').textContent = '作出四项选择，再检查这个情境。';
    else if (!result.complete) byId('feedback').textContent = '还有未选择的项目；本次没有登记为首答。';
    else {
      byId('feedback').append(el('p', result.qualified ? '当前判断合适。' : '请根据情境订正。'));
      if (!result.matches.effect) byId('feedback').append(el('p', '分清交流受干扰与强声暴露的听力风险。题中强调的主要影响不同。'));
      byId('feedback').append(el('p', s.explanation));
      if (!result.matches.evidence) byId('feedback').append(el('p', '图与选择没有测量现场声级，不能证明完全消声、安全暴露或已完成调查。'));
    }
    byId('first').textContent = entry.first ? (entry.first.qualified ? '首个完整判断：合适。' : '首个完整判断：需订正。') + describe(entry.first) : '首个完整判断：尚未登记。';
    byId('current').textContent = result?.complete ? '当前已检查：' + (result.qualified ? '合适。' : '需订正。') + describe(result) : '当前：待选择或再次检查。';
    const count = model.scenarios.filter(s => state.entries[s.id].current?.qualified).length;
    byId('progress').textContent = state.submittedRevision === state.revision ? `第 ${state.round} 轮的 3 个情境已显式提交。` : `第 ${state.round} 轮：当前已检查合适 ${count} / 3 个；尚未提交。`;
    byId('submit').disabled = !model.canSubmit(state);
    byId('ledger').replaceChildren();
    for (const scenario of model.scenarios) {
      const e = state.entries[scenario.id], row = el('li');
      row.append(el('strong', scenario.title + '：'), el('span', e.current?.qualified ? '当前合适' : '待检查或订正')); byId('ledger').append(row);
    }
    byId('history').replaceChildren();
    for (const [index, h] of state.history.entries()) {
      const d = el('details'); d.append(el('summary', `历史提交 ${index + 1} · 第 ${h.round} 轮`));
      for (const scenario of model.scenarios) {
        const e = h.entries[scenario.id];
        d.append(el('p', scenario.title + '｜首答' + (e.first.qualified ? '合适。' : '需订正。') + describe(e.first)));
        d.append(el('p', '提交时的判断：合适。' + describe(e.current)));
      }
      byId('history').append(d);
    }
  }
  byId('check').addEventListener('click', () => { state = model.check(state, active); render(); });
  byId('submit').addEventListener('click', () => { state = model.submit(state); render(); });
  byId('round').addEventListener('click', () => { state = model.newRound(state); active = model.scenarios[0].id; render(); });
  render(); byId('inputs').disabled = false; byId('check').disabled = false; byId('round').disabled = false;
  byId('practice').dataset.ready = 'true';
})();
