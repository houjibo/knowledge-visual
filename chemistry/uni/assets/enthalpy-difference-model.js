(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EnthalpyDifferenceModel = factory();
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function parse(raw) {
    if (typeof raw !== 'string' || raw.trim() === '') return Object.freeze({valid: false, message: '请填写相对焓，空白不代表零。'});
    const text = raw.trim().replace(/^−/, '-');
    if (!/^[+-]?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return Object.freeze({valid: false, message: '请输入十进制数，最多两位小数。'});
    const value = Number(text);
    if (!Number.isFinite(value) || Math.abs(value) > 1000) return Object.freeze({valid: false, message: '本模型的输入范围为 −1000 至 1000 kJ。'});
    const cents = Math.round(value * 100) || 0;
    return Object.freeze({valid: true, cents});
  }
  function axis(first, second) {
    let low = Math.min(first, second), high = Math.max(first, second);
    if (low === high) { low -= 50; high += 50; }
    const span = high - low;
    const target = (span * 1.24) / 5, power = 10 ** Math.floor(Math.log10(target));
    const step = Math.max(.01, [1, 2, 5, 10].find(n => n * power >= target) * power);
    const min = Math.floor((low - span * .12) / step) * step;
    const max = Math.ceil((high + span * .12) / step) * step;
    const ticks = Array.from({length: Math.round((max - min) / step) + 1}, (_, i) => Number((min + i * step).toFixed(2)));
    return Object.freeze({min, max, step, ticks: Object.freeze(ticks)});
  }
  function calculate(initialRaw, finalRaw) {
    const initial = parse(initialRaw), final = parse(finalRaw);
    if (!initial.valid || !final.valid) return Object.freeze({valid: false, initial, final});
    const deltaCents = final.cents - initial.cents;
    return Object.freeze({valid: true, initial, final, deltaCents, kind: deltaCents < 0 ? 'exothermic' : deltaCents > 0 ? 'endothermic' : 'zero',
      axis: axis(initial.cents / 100, final.cents / 100)});
  }
  function format(cents, signed = false) {
    if (!Number.isSafeInteger(cents)) throw new TypeError('Enthalpy must use integer hundredths of a kJ');
    return (signed && cents > 0 ? '+' : '') + (cents / 100).toFixed(2);
  }
  return Object.freeze({parse, calculate, format});
});
