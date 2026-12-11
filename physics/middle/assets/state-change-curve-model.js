/* Pure-water qualitative phase diagram at standard atmospheric pressure.
 * Durations and slopes are teaching choices, not measured physical data. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StateChangeCurveModel = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const modes = {
    heat: {
      times: [0, 2, 5, 10, 16, 18], temperatures: [-10, 0, 0, 100, 100, 120],
      phases: ['solid-warming', 'melting', 'liquid-warming', 'boiling', 'gas-warming'],
      labels: ['固态升温', '熔化 · 固液共存', '液态升温', '沸腾 · 液气共存', '气态升温'],
      icons: ['🧊', '🧊💧', '💧', '💧☁️', '☁️']
    },
    cool: {
      times: [0, 2, 8, 13, 16, 18], temperatures: [120, 100, 100, 0, 0, -10],
      phases: ['gas-cooling', 'condensing', 'liquid-cooling', 'freezing', 'solid-cooling'],
      labels: ['气态降温', '液化 · 液气共存', '液态降温', '凝固 · 固液共存', '固态降温'],
      icons: ['☁️', '💧☁️', '💧', '🧊💧', '🧊']
    }
  };
  const validMode = mode => typeof mode === 'string' && Object.hasOwn(modes, mode);
  const validTime = time => Number.isFinite(time) && time >= 0 && time <= 18;
  function sample(mode, time) {
    if (!validMode(mode) || !validTime(time)) return null;
    const m = modes[mode];
    let index = 0;
    while (index < 4 && time >= m.times[index + 1]) index++;
    const start = m.times[index], end = m.times[index + 1];
    const progress = (time - start) / (end - start);
    return {time, temperature: m.temperatures[index] + progress * (m.temperatures[index + 1] - m.temperatures[index]),
      phaseId: m.phases[index], phaseIndex: index, label: m.labels[index], icon: m.icons[index],
      phaseStart: start, phaseEnd: end, progress, complete: time === 18};
  }
  function create(mode = 'heat') {
    return validMode(mode) ? {mode, time: 0, speed: 1, playing: false} : null;
  }
  function validState(state) {
    return state && validMode(state.mode) && validTime(state.time) && Number.isFinite(state.speed) &&
      state.speed >= .3 && state.speed <= 3 && typeof state.playing === 'boolean';
  }
  function advance(state, elapsed) {
    if (!validState(state) || !Number.isFinite(elapsed) || elapsed < 0) return null;
    const time = state.playing ? Math.min(18, state.time + elapsed * state.speed) : state.time;
    return {...state, time, playing: state.playing && time < 18};
  }
  function next(state) {
    if (!validState(state)) return null;
    return {...state, time: sample(state.mode, state.time).phaseEnd, playing: false};
  }
  function trace(mode, time) {
    if (!validMode(mode) || !validTime(time)) return null;
    const points = modes[mode].times.filter(t => t < time).map(t => sample(mode, t));
    points.push(sample(mode, time));
    return points;
  }
  return Object.freeze({create, sample, advance, next, trace});
});
