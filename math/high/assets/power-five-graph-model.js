(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVPowerFiveGraphModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const cases = Object.freeze([
    {id: 'linear', formula: 'y=x', domain: 'all', range: 'R', parity: 'odd', trend: 'all-increasing',
      reason: '定义域和值域都是 R；f(−x)=−f(x)，图像关于原点对称；x 越大，函数值越大。'},
    {id: 'reciprocal', formula: 'y=1/x', domain: 'nonzero', range: 'R\\{0}', parity: 'odd', trend: 'split-decreasing',
      reason: '分母不能为 0，定义域和值域均为 R\\{0}；f(−x)=−f(x)。在 (−∞,0) 和 (0,+∞) 各自递减，但不能跨过无定义的 0 说它在整个定义域递减。'},
    {id: 'square', formula: 'y=x²', domain: 'all', range: '[0,+∞)', parity: 'even', trend: 'turn-up',
      reason: '定义域是 R，值域是 [0,+∞)；f(−x)=f(x)，图像关于 y 轴对称；在 (−∞,0] 递减，在 [0,+∞) 递增。'},
    {id: 'root', formula: 'y=√x', domain: 'nonnegative', range: '[0,+∞)', parity: 'neither', trend: 'nonnegative-increasing',
      reason: '实数平方根要求 x≥0，定义域和值域都是 [0,+∞)；定义域不关于 0 对称，故非奇非偶；在 [0,+∞) 递增。'},
    {id: 'cube', formula: 'y=x³', domain: 'all', range: 'R', parity: 'odd', trend: 'all-increasing',
      reason: '定义域和值域都是 R；f(−x)=−f(x)，图像关于原点对称；x 越大，立方值越大。'}
  ]);
  const byId = Object.fromEntries(cases.map(item => [item.id, item]));
  const inputs = Object.freeze([-1, 0, 0.25, 1, 2]);

  function getCase(id) {
    const item = byId[id];
    if (!item) throw new RangeError('未知的幂函数例子。');
    return item;
  }

  function evaluate(id, x) {
    getCase(id);
    if (!Number.isFinite(x)) throw new RangeError('输入须为有限实数。');
    if (id === 'linear') return x;
    if (id === 'reciprocal') return x === 0 ? null : 1 / x;
    if (id === 'square') return x * x;
    if (id === 'root') return x < 0 ? null : Math.sqrt(x);
    return x * x * x;
  }

  function graphSegments(id) {
    getCase(id);
    const segments = [];
    let segment = [];
    for (let i = -100; i <= 100; i++) {
      const x = i / 50;
      const y = evaluate(id, x);
      if (y === null || y < -2 || y > 2) {
        if (segment.length) segments.push(segment);
        segment = [];
      } else segment.push({x, y});
    }
    if (segment.length) segments.push(segment);
    return segments;
  }

  function check(id, answer) {
    const item = getCase(id);
    if (!answer || !answer.domain || !answer.parity || !answer.trend) {
      return {status: 'incomplete', wrong: [], feedback: '请先判断定义域、对称性和变化方式。'};
    }
    const wrong = ['domain', 'parity', 'trend'].filter(key => answer[key] !== item[key]);
    const labels = {domain: '定义域', parity: '对称性', trend: '变化方式'};
    return {status: wrong.length ? 'wrong' : 'correct', wrong,
      feedback: `${wrong.length ? `请核对${wrong.map(key => labels[key]).join('、')}。` : '判断正确。'}${item.reason}`};
  }

  function formatValue(value) {
    if (value === null) return '未定义';
    const rounded = Number(value.toFixed(6));
    return Math.abs(value - rounded) < 1e-10 ? String(rounded) : `≈${value.toFixed(3)}`;
  }

  function comparisonRows() {
    return inputs.map(x => ({x, label: x === 0.25 ? '1/4' : String(x),
      values: Object.fromEntries(cases.map(item => [item.id, formatValue(evaluate(item.id, x))]))}));
  }

  return Object.freeze({cases, inputs, getCase, evaluate, graphSegments, check, comparisonRows});
});
