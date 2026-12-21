/* Idealized readings for the same graduated vessel, empty and filled. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LiquidDensityModel = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const samples = Object.freeze([
    Object.freeze({name: '液体 A', empty: 42.0, filled: 92.0, volume: 50}),
    Object.freeze({name: '液体 B', empty: 36.4, filled: 76.4, volume: 50}),
    Object.freeze({name: '液体 C', empty: 51.2, filled: 111.2, volume: 60})
  ]);
  function calculate(index) {
    if (!Number.isInteger(index) || index < 0 || index >= samples.length) return null;
    const sample = samples[index];
    const mass = Math.round((sample.filled - sample.empty) * 10) / 10;
    return {...sample, mass, density: Math.round(mass / sample.volume * 100) / 100};
  }
  function matches(value, expected) {
    return typeof value === 'string' && value.trim() !== '' &&
      /^\d+(?:\.\d+)?$/.test(value.trim()) && Number(value) === expected;
  }
  return {count: samples.length, calculate, matches};
});
