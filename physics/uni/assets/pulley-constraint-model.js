(function (root) {
  'use strict';
  function solve(m1, m2, g = 9.8) {
    if (![m1, m2, g].every(v => Number.isFinite(v) && v > 0)) throw new RangeError('Positive values required');
    const a2 = (m2 - 2 * m1) * g / (m2 + 4 * m1);
    const a1 = -2 * a2;
    const tension = m1 * (g - a1);
    return { a1, a2, tension };
  }
  function displacement(delta2) {
    if (!Number.isFinite(delta2)) throw new RangeError('Invalid displacement');
    return { delta1: -2 * delta2, delta2 };
  }
  const api = { solve, displacement };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PulleyConstraintModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
