(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.KVLibraryAgentModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function freeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.freeze(value);
      Object.values(value).forEach(freeze);
    }
    return value;
  }
  const catalog = freeze([
    {title:'星空图册', available:true},
    {title:'河流地图', available:false},
    {title:'昆虫观察', available:true},
    {title:'古桥故事', available:false}
  ]);
  const states = freeze([
    {id:'clarify', label:'书名不明确'},
    {id:'available', label:'找到书且可借'},
    {id:'borrowed', label:'找到书但已借出'},
    {id:'unknown', label:'目录没有这本书'}
  ]);
  const actions = freeze([
    {id:'ask-title', label:'请读者补充书名'},
    {id:'report-available', label:'告知目录显示可借'},
    {id:'suggest-reservation', label:'建议向馆员询问预约'},
    {id:'ask-librarian', label:'请馆员核实目录外信息'}
  ]);
  const episodes = freeze([
    {id:'vague', request:'我想借一本关于星星的书。', title:null},
    {id:'star', request:'我想借《星空图册》。', title:'星空图册'},
    {id:'river', request:'我想借《河流地图》。', title:'河流地图'},
    {id:'missing', request:'我想借《沙漠植物》。', title:'沙漠植物'},
    {id:'insects', request:'我想借《昆虫观察》。', title:'昆虫观察'},
    {id:'bridge', request:'我想借《古桥故事》。', title:'古桥故事'}
  ]);
  const stateIds = states.map(item => item.id);
  const actionIds = actions.map(item => item.id);
  function runEpisode(episodeId, policy) {
    if (!policy || typeof policy !== 'object' || Array.isArray(policy) ||
        Object.keys(policy).length !== stateIds.length ||
        stateIds.some(id => !actionIds.includes(policy[id]))) {
      throw new RangeError('Every state must have one known action');
    }
    const episode = episodes.find(item => item.id === episodeId);
    if (!episode) throw new RangeError('Unknown episode');
    const book = episode.title === null ? null : catalog.find(item => item.title === episode.title);
    const state = episode.title === null ? 'clarify' : !book ? 'unknown' : book.available ? 'available' : 'borrowed';
    const expected = {clarify:'ask-title', available:'report-available', borrowed:'suggest-reservation', unknown:'ask-librarian'}[state];
    return freeze({episodeId, request:episode.request, lookup:episode.title, state,
      action:policy[state], expected, success:policy[state] === expected});
  }
  function evaluate(policy) {
    const results = episodes.map(episode => runEpisode(episode.id, policy));
    return freeze({results, successes:results.filter(result => result.success).length, total:results.length});
  }
  return freeze({catalog, states, actions, episodes, runEpisode, evaluate});
});
