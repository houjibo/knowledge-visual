(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVLinearCoefficients = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Both contexts are fictional and restricted to the stated interval.
  const contexts = {
    tank: {
      name: '水箱放水', xLabel: '放水时间（分钟）', yLabel: '剩余水量（升）',
      record: '水箱匀速放水。第 1 分钟剩 10 升，第 4 分钟剩 4 升。只研究开始至放完的过程。',
      points: [[1, 10], [4, 4]], domain: [0, 6], prediction: 5,
      k: -2, b: 12, yMax: 12, reason: '放完后水量不能继续减少，时间从开始放水算起。',
    },
    fare: {
      name: '模拟车费', xLabel: '行程（千米）', yLabel: '费用（元）',
      record: '一辆模拟车按固定起步费和每千米费用计费。行驶 0 千米收费 8 元，4 千米收费 20 元。只研究 0 至 8 千米。',
      points: [[0, 8], [4, 20]], domain: [0, 8], prediction: 6,
      k: 3, b: 8, yMax: 32, reason: '行程不能为负，本题只给出 0 至 8 千米的计费规则。',
    },
  };

  function checkNumber(raw, expected) {
    const value = String(raw).normalize('NFKC').trim().replace(/−/g, '-');
    if (!value) return 'empty';
    if (value.length > 40 || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)) return 'format';
    const negative = value.startsWith('-');
    const [whole, decimal = ''] = value.replace(/^[+-]/, '').split('.');
    const numerator = BigInt((whole || '0') + decimal) * (negative ? -1n : 1n);
    return numerator === BigInt(expected) * 10n ** BigInt(decimal.length) ? 'correct' : 'incorrect';
  }

  function evaluate(context, x) {
    if (!Number.isFinite(x) || x < context.domain[0] || x > context.domain[1]) return null;
    const [[x1, y1], [x2, y2]] = context.points;
    const k = (y2 - y1) / (x2 - x1);
    const b = y1 - k * x1;
    return {k, b, y: k * x + b};
  }

  return {contexts, checkNumber, evaluate};
});
