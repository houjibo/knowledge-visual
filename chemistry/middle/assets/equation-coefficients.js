(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EquationCoefficients = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const divisor = values => values.reduce(gcd);
  function evaluate(raw, answer) {
    if (!Array.isArray(raw) || !Array.isArray(answer) || !answer.length || raw.length !== answer.length ||
        answer.some(v => !Number.isInteger(v) || v < 1 || v > 20) || divisor(answer) !== 1) {
      return Object.freeze({status: 'invalid-problem'});
    }
    if (raw.some(v => typeof v !== 'string' || !v.trim())) return Object.freeze({status: 'missing'});
    if (raw.some(v => !/^\d+$/.test(v.trim()))) return Object.freeze({status: 'format'});
    const values = raw.map(v => Number(v.trim()));
    if (values.some(v => !Number.isSafeInteger(v) || v < 1 || v > 20)) return Object.freeze({status: 'range'});
    const factor = divisor(values);
    if (values.some((v, i) => v / factor !== answer[i])) return Object.freeze({status: 'unbalanced'});
    return Object.freeze({status: factor === 1 ? 'correct' : 'reduce', values: Object.freeze(values)});
  }
  return Object.freeze({evaluate});
});
