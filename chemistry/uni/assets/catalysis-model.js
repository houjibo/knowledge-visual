(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.CatalysisModel = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const example = {delta: -40, forward: 80, catalyzed: 50};

  function profile(delta, forward, catalyzed) {
    if (![delta, forward, catalyzed].every(Number.isFinite) ||
        forward <= Math.max(0, delta) || catalyzed <= Math.max(0, delta) ||
        catalyzed >= forward) return null;
    return {
      reactant: 0, product: delta, delta,
      uncatalyzed: {peak: forward, forward, reverse: forward - delta},
      catalyzed: {peak: catalyzed, forward: catalyzed, reverse: catalyzed - delta}
    };
  }

  function checkAnswer(reverse, equilibrium, motion) {
    return String(reverse).trim() === '90' && equilibrium === 'same' && motion === 'same';
  }

  return {example, profile, checkAnswer};
});
