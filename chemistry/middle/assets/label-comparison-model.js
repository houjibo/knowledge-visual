(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.MiddleChemistryLabelModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const atomicMass = Object.freeze({Ca: 40, C: 12, O: 16});
  const samples = Object.freeze({
    A: Object.freeze({tabletGrams: 1.5, carbonateGrams: 0.9}),
    B: Object.freeze({tabletGrams: 2, carbonateGrams: 1.1})
  });
  const carbonateFormulaMass = atomicMass.Ca + atomicMass.C + 3 * atomicMass.O;

  function calculate(sample) {
    if (!sample || !Number.isFinite(sample.tabletGrams) || !Number.isFinite(sample.carbonateGrams) ||
        sample.tabletGrams <= 0 || sample.carbonateGrams < 0 || sample.carbonateGrams > sample.tabletGrams) return null;
    return {
      carbonatePercent: 100 * sample.carbonateGrams / sample.tabletGrams,
      calciumGrams: sample.carbonateGrams * atomicMass.Ca / carbonateFormulaMass
    };
  }

  function check(answers) {
    const a = calculate(samples.A), b = calculate(samples.B);
    const numeric = (value, expected) => typeof value === 'string' && value.trim() !== '' &&
      Number.isFinite(Number(value)) && Math.abs(Number(value) - expected) < 1e-8;
    return {
      ingredient: answers.ingredient === 'CaCO3',
      percentA: numeric(answers.percentA, a.carbonatePercent),
      percentB: numeric(answers.percentB, b.carbonatePercent),
      calciumA: numeric(answers.calciumA, a.calciumGrams),
      calciumB: numeric(answers.calciumB, b.calciumGrams),
      equalMass: answers.equalMass === 'A',
      perTablet: answers.perTablet === 'B'
    };
  }

  return Object.freeze({atomicMass, samples, carbonateFormulaMass, calculate, check});
});
