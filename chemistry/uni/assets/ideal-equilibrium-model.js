(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IdealEquilibriumModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const R = 8.314;
  const entropy = 50;

  function create(temperature, enthalpy, productFraction) {
    if (!Number.isFinite(temperature) || temperature <= 0 || !Number.isFinite(enthalpy) ||
        !Number.isFinite(productFraction) || productFraction < 0 || productFraction > 1) {
      throw new RangeError('Invalid ideal equilibrium parameters');
    }
    const deltaG = enthalpy * 1000 - temperature * entropy;
    const K = Math.exp(-deltaG / (R * temperature));
    if (!Number.isFinite(K) || K === 0) throw new RangeError('Equilibrium constant outside model range');
    const forwardConstant = K / (1 + K);
    const reverseConstant = 1 / (1 + K);
    const initialA = 1 - productFraction;
    const Q = initialA === 0 ? Infinity : productFraction / initialA;
    const equal = Number.isFinite(Q) && Math.abs(Q - K) <= 1e-10 * Math.max(Q, K);
    const direction = equal ? 'equilibrium' : Q < K ? 'forward' : 'reverse';
    function at(time) {
      if (!Number.isFinite(time) || time < 0) throw new RangeError('Time must be nonnegative');
      const decay = Math.exp(-time);
      const a = initialA * decay + reverseConstant * (1 - decay);
      const c = productFraction * decay + forwardConstant * (1 - decay);
      return {a, c, forward: forwardConstant * a, reverse: reverseConstant * c};
    }
    return {K, deltaG, Q, direction, forwardConstant, reverseConstant,
      equilibriumA: reverseConstant, equilibriumC: forwardConstant, at};
  }
  return Object.freeze({create, R, entropy});
});
