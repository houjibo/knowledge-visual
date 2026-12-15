(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.DataSafetyModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const fields = ['group', 'count', 'name', 'phone'];
  function sharing(input, audience, response) {
    const valid = Array.isArray(input) && Array.from(input).every(f => fields.includes(f)) &&
      new Set(input).size === input.length;
    const selected = valid ? new Set(input) : new Set();
    return {
      fields: valid && selected.size === 2 && selected.has('group') && selected.has('count'),
      audience: audience === 'teacher',
      response: response === 'restrict-and-tell'
    };
  }
  function platform(evidence, conclusion) {
    return {
      evidence: evidence === 'permissions-export-restore',
      conclusion: conclusion === 'limited-control'
    };
  }
  function passed(result) { const values = Object.values(result); return values.length > 0 && values.every(value => value === true); }
  return {fields, sharing, platform, passed};
});
