(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.GenerativeNoticesModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const drafts = Object.freeze({
    ungrounded: '8 路将于 6 月 12 日全天停靠西门站，并新增直达市图书馆的班次。',
    grounded: '6 月 12 日 9 时至 12 时，8 路临时停靠东门站，北门站暂停停靠。具体绕行路线尚未公告。'
  });
  const answers = Object.freeze({
    capability: 'generates-text', evidence: 'unsupported-details',
    notice: 'grounded-review', impact: 'missed-stop'
  });
  function check(viewed, choices) {
    if (!viewed || viewed.ungrounded !== true || viewed.grounded !== true) return {ready:false, wrong:[]};
    if (!choices || typeof choices !== 'object') return {ready:true, wrong:Object.keys(answers)};
    return {ready:true, wrong:Object.keys(answers).filter(key => choices[key] !== answers[key])};
  }
  return {drafts, answers, check};
});
