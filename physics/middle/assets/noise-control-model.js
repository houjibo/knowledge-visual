(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.NoiseControlModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.values(value).forEach(freeze); Object.freeze(value);
    }
    return value;
  }
  const scenarios = freeze([
    {id: 'machine', title: '先处理松动的设备', context: '教室外的一台施工设备因部件松动产生额外振动，师生难以听清交谈。现在要先针对设备本身的这个原因选办法。', effect: 'interference', measure: 'maintenance', stage: 'source', explanation: '维护并紧固松动部件，针对的是声源产生的额外振动。屏障和护耳用品作用在别处；把音乐开得更响并未消除这个原因。'},
    {id: 'barrier', title: '减少传向教室的声音', context: '设备已按要求维护，但声音仍影响教室内的交流。给定条件允许在设备与教室之间设置合适的隔声屏障；这次要从传播过程考虑。', effect: 'interference', measure: 'barrier', stage: 'path', explanation: '设备与教室之间的隔声屏障作用在传播途中。它不使设备停止振动，也不保证所有频率的声音都被完全挡住。'},
    {id: 'protection', title: '保护作业者的双耳', context: '一个噪声作业场所已有源头与传播控制。作业者仍须遵守专门防护要求，本题关注强声暴露的听力风险，并进一步保护双耳。', effect: 'hearing', measure: 'protectors', stage: 'receiver', explanation: '正确使用合适的护耳用品，作用在接收者处。它不能替代源头与传播控制；实际防护还取决于选型、佩戴和暴露条件。'}
  ]);
  const choices = freeze({
    effect: [
      {id: 'interference', text: '干扰交流或休息'},
      {id: 'hearing', text: '强声暴露可能损伤听力'},
      {id: 'frequency-only', text: '只与音调高低有关，与影响无关'}
    ],
    measure: [
      {id: 'maintenance', text: '维护设备，紧固松动部件以减小额外振动'},
      {id: 'barrier', text: '在设备与人之间设置合适的隔声屏障'},
      {id: 'protectors', text: '按要求正确使用合适的护耳用品'},
      {id: 'mask', text: '把另一段音乐开得更响，盖住原来的声音'}
    ],
    stage: [
      {id: 'source', text: '声源处', detail: '改变声音的产生'},
      {id: 'path', text: '传播途中', detail: '减少传向人的声音'},
      {id: 'receiver', text: '接收者处', detail: '保护人的双耳'}
    ],
    evidence: [
      {id: 'bounded', text: '判断措施的作用位置；现场效果仍需条件和测量'},
      {id: 'silent', text: '选对措施就证明现场完全没有噪声'},
      {id: 'always-safe', text: '戴上任何耳罩就保证强声暴露安全'},
      {id: 'survey-done', text: '答完这些情境就完成了社区噪声调查'}
    ]
  });
  const fields = Object.keys(choices);
  function scene(id) {
    const value = scenarios.find(s => s.id === id);
    if (!value) throw new RangeError('unknown noise situation');
    return value;
  }
  function evaluate(id, selection) {
    const s = scene(id);
    if (!selection || typeof selection !== 'object' || Array.isArray(selection) || Object.keys(selection).length !== fields.length || fields.some(k => !Object.hasOwn(selection, k))) throw new TypeError('four named choices required');
    for (const k of fields) if (selection[k] !== '' && !choices[k].some(o => o.id === selection[k])) throw new RangeError('unknown choice');
    const missing = fields.filter(k => !selection[k]);
    const matches = Object.fromEntries(fields.map(k => [k, selection[k] === (k === 'evidence' ? 'bounded' : s[k])]));
    return freeze({complete: missing.length === 0, qualified: missing.length === 0 && Object.values(matches).every(Boolean), missing, matches, selection: {...selection}});
  }
  function newRound(previous) {
    return freeze({round: previous ? previous.round + 1 : 1, revision: 0, submittedRevision: null, entries: Object.fromEntries(scenarios.map(s => [s.id, {selection: Object.fromEntries(fields.map(k => [k, ''])), first: null, current: null}])), history: previous ? previous.history : []});
  }
  function edit(state, id, field, value) {
    scene(id);
    if (!fields.includes(field) || (value !== '' && !choices[field].some(o => o.id === value))) throw new RangeError('unknown choice');
    const prior = state.entries[id];
    if (prior.selection[field] === value) return state;
    const entry = {...prior, selection: {...prior.selection, [field]: value}, current: null};
    return freeze({...state, revision: state.revision + 1, entries: {...state.entries, [id]: entry}});
  }
  function check(state, id) {
    scene(id);
    const prior = state.entries[id], result = evaluate(id, prior.selection);
    if (JSON.stringify(prior.current) === JSON.stringify(result)) return state;
    return freeze({...state, revision: state.revision + 1, entries: {...state.entries, [id]: {...prior, first: prior.first || (result.complete ? result : null), current: result}}});
  }
  function canSubmit(state) { return scenarios.every(s => state.entries[s.id].current?.qualified) && state.submittedRevision !== state.revision; }
  function submit(state) {
    if (!canSubmit(state)) return state;
    const snapshot = freeze({round: state.round, entries: Object.fromEntries(scenarios.map(s => [s.id, {first: state.entries[s.id].first, current: state.entries[s.id].current}]))});
    return freeze({...state, submittedRevision: state.revision, history: [...state.history, snapshot]});
  }
  return freeze({scenarios, choices, fields, evaluate, newRound, edit, check, canSubmit, submit});
});
