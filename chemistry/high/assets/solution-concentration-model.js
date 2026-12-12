(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.SolutionConcentration = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const records = Object.freeze([
    Object.freeze({id: 'salt-250', title: '氯化钠溶液甲', solute: 'NaCl', mass: 5.85, molarMass: 58.5, millilitres: 250}),
    Object.freeze({id: 'salt-500', title: '氯化钠溶液乙', solute: 'NaCl', mass: 5.85, molarMass: 58.5, millilitres: 500}),
    Object.freeze({id: 'sugar-500', title: '蔗糖溶液', solute: 'C₁₂H₂₂O₁₁', mass: 17.1, molarMass: 342, millilitres: 500}),
  ]);

  function readNumber(input) {
    const text = String(input ?? '').normalize('NFKC').trim();
    const part = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
    if (!new RegExp('^' + part + '(?:\\s*/\\s*' + part + ')?$').test(text)) return null;
    const [top, bottom = '1'] = text.split('/');
    const value = Number(top) / Number(bottom);
    return Number.isFinite(value) && value > 0 ? value : null;
  }

  function checkAnswers(id, answers) {
    const record = records.find(item => item.id === id);
    if (!record) return {ok: false, field: 'record', error: 'unknown'};
    if (answers.meaning !== 'solution') return {ok: false, field: 'meaning', error: 'incorrect'};
    const amount = record.mass / record.molarMass;
    const volume = record.millilitres / 1000;
    const concentration = amount / volume;
    for (const [field, expected] of Object.entries({amount, volume, concentration})) {
      const text = String(answers[field] ?? '').trim();
      if (!text) return {ok: false, field, error: 'empty'};
      const value = readNumber(text);
      if (value === null) return {ok: false, field, error: 'format'};
      if (Math.abs(value - expected) > 1e-10) return {ok: false, field, error: 'incorrect'};
    }
    return {ok: true, amount, volume, concentration};
  }

  return Object.freeze({records, readNumber, checkAnswers});
});
