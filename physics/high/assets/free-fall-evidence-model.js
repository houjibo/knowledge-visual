(function (root) {
  'use strict';
  const g = 9.8;
  const times = Object.freeze([0, 0.25, 0.5, 0.75, 1]);
  // Downward displacement from rest. Air cases use illustrative quadratic drag.
  function distance(time, terminalSpeed) {
    if (!Number.isFinite(time) || time < 0) throw new RangeError('Invalid time');
    if (terminalSpeed === Infinity) return g * time * time / 2;
    if (!Number.isFinite(terminalSpeed) || terminalSpeed <= 0) throw new RangeError('Invalid terminal speed');
    const x = g * time / terminalSpeed;
    const logCosh = Math.abs(x) + Math.log1p(Math.exp(-2 * Math.abs(x))) - Math.LN2;
    return terminalSpeed * terminalSpeed / g * logCosh;
  }
  function records(mode) {
    const speeds = { vacuum: [Infinity], air: [12, 35] }[mode];
    if (!speeds) throw new RangeError('Invalid mode');
    return times.map(time => ({ time, distances: speeds.map(speed => Number(distance(time, speed).toFixed(3))) }));
  }
  const api = { g, times, distance, records };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FreeFallEvidenceModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
