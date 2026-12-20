(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FaradayYieldModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';
  const F = 96485;
  const copperMolarMass = 63.55;
  function calculate({current, minutes, efficiency}) {
    if (![0.5, 1, 2].includes(current) || ![30, 60].includes(minutes) ||
        ![0.8, 1].includes(efficiency)) throw new RangeError('invalid scenario');
    const charge = current * minutes * 60;
    const electrons = charge / F;
    const ideal = copperMolarMass * electrons / 2;
    return {charge, electrons, ideal, deposited: ideal * efficiency};
  }
  function matches(input, expected, tolerance) {
    if (typeof input !== 'string' || !/^\d+(\.\d+)?$/.test(input.trim())) return false;
    return Math.abs(Number(input) - expected) <= tolerance + Number.EPSILON;
  }
  return {calculate, matches};
});
