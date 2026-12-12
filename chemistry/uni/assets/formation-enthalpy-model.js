(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./enthalpy-difference-model.js'));
  else root.FormationEnthalpyModel = factory(root.EnthalpyDifferenceModel);
})(typeof globalThis === 'object' ? globalThis : this, function (difference) {
  'use strict';
  const species = Object.freeze({
    'methane-g': Object.freeze({label: 'CH₄(g)', centsPerMol: -7487, source: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C74828&Mask=1&Units=SI'}),
    'oxygen-g': Object.freeze({label: 'O₂(g)', centsPerMol: 0, source: 'https://cccbdb.nist.gov/exp2x.asp?casno=7782447&charge=0'}),
    'carbon-dioxide-g': Object.freeze({label: 'CO₂(g)', centsPerMol: -39352, source: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C124389&Mask=1&Units=SI'}),
    'water-l': Object.freeze({label: 'H₂O(l)', centsPerMol: -28583, source: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=3&Units=SI'}),
    'water-g': Object.freeze({label: 'H₂O(g)', centsPerMol: -24183, source: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C7732185&Mask=3&Units=SI'})
  });
  const term = (id, moles) => Object.freeze({id, moles});
  const reaction = (id, title, equation, reactants, products, intermediate = []) => Object.freeze({id, title, equation,
    reactants: Object.freeze(reactants), products: Object.freeze(products), intermediate: Object.freeze(intermediate)});
  const records = Object.freeze([
    reaction('combustion-liquid', '甲烷燃烧 · 液态水', 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l)', [term('methane-g', 1), term('oxygen-g', 2)], [term('carbon-dioxide-g', 1), term('water-l', 2)]),
    reaction('combustion-vapor', '甲烷燃烧 · 气态水', 'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(g)', [term('methane-g', 1), term('oxygen-g', 2)], [term('carbon-dioxide-g', 1), term('water-g', 2)]),
    reaction('two-water-vaporization', '2 mol 水的汽化', '2 H₂O(l) → 2 H₂O(g)', [term('water-l', 2)], [term('water-g', 2)]),
    reaction('water-cycle', '汽化再冷凝', 'H₂O(l) → H₂O(g) → H₂O(l)', [term('water-l', 1)], [term('water-l', 1)], [term('water-g', 1)])
  ]);
  const sum = terms => terms.reduce((total, t) => total + t.moles * species[t.id].centsPerMol, 0);
  function calculate(id) {
    const record = records.find(r => r.id === id);
    if (!record) throw new TypeError('Unknown given thermochemical record');
    const reactantCents = sum(record.reactants), productCents = sum(record.products), deltaCents = productCents - reactantCents;
    const intermediateCents = record.intermediate.length ? sum(record.intermediate) : null;
    return Object.freeze({record, reactantCents, productCents, deltaCents,
      kind: deltaCents < 0 ? 'exothermic' : deltaCents > 0 ? 'endothermic' : 'zero',
      legCents: Object.freeze(intermediateCents === null ? [deltaCents] : [intermediateCents - reactantCents, productCents - intermediateCents]),
      diagram: difference.calculate((reactantCents / 100).toFixed(2), (productCents / 100).toFixed(2))});
  }
  function check(id, raw = {}) {
    const expected = calculate(id), fields = {};
    for (const [key, value] of [['reactants', expected.reactantCents], ['products', expected.productCents], ['delta', expected.deltaCents]]) {
      const parsed = difference.parse(raw[key]);
      fields[key] = Object.freeze({valid: parsed.valid, correct: parsed.valid && parsed.cents === value,
        message: parsed.valid ? '' : !raw[key] || !String(raw[key]).trim() ? '请先填写这一项，空白不代表零。' : parsed.message});
    }
    const natureValid = ['exothermic', 'endothermic', 'zero'].includes(raw.kind);
    fields.kind = Object.freeze({valid: natureValid, correct: natureValid && raw.kind === expected.kind, message: natureValid ? '' : '请选择吸放热或净焓变为零。'});
    const entries = Object.values(fields);
    return Object.freeze({expected, fields: Object.freeze(fields), complete: entries.every(f => f.valid), solved: entries.every(f => f.correct)});
  }
  return Object.freeze({species, records, calculate, check, format: difference.format});
});
