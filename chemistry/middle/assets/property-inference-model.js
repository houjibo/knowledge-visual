/* Recorded observations for a closed set of candidate substances. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PropertyInferenceModel = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const candidates = {
    salt:{formula:'NaCl',elements:'Na、Cl'},
    carbonate:{formula:'Na₂CO₃',elements:'Na、C、O'},
    sugar:{formula:'C₁₂H₂₂O₁₁',elements:'C、H、O'}
  };
  const cases = [
    {name:'样品 A',conductivity:'明显高于纯水',gas:'未观察到气体',identity:'salt',evidence:'both'},
    {name:'样品 B',conductivity:'明显高于纯水',gas:'产生气体，另有记录确认是 CO₂',identity:'carbonate',evidence:'both'},
    {name:'样品 C',conductivity:'接近纯水',gas:'未观察到气体',identity:'sugar',evidence:'both'},
    {name:'样品 D',conductivity:'未记录',gas:'未记录',identity:'unknown',evidence:'solubility'}
  ];
  function get(index) {
    if (!Number.isInteger(index) || index < 0 || index >= cases.length) return null;
    const c = cases[index], result = candidates[c.identity];
    return {...c, formula:result ? result.formula : null, elements:result ? result.elements : null};
  }
  return {count:cases.length, get};
});
