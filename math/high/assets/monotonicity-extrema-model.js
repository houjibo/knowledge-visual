(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVMonotonicityExtremaModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const modes = Object.freeze([
    {id: 'real', title: '实际矩形：两边都大于 0', domain: '(0,6)', endpointClosed: false,
      increasing: '(0,3]', decreasing: '[3,6)', minStatus: 'none', minWhere: 'none'},
    {id: 'extended', title: '数学扩展：容许零边长', domain: '[0,6]', endpointClosed: true,
      increasing: '[0,3]', decreasing: '[3,6]', minStatus: 'attained', minWhere: 'both'}
  ]);
  const labels = {incStart: '递增区间起点', incStartClosed: '递增区间起点开闭',
    incEnd: '递增区间终点', incEndClosed: '递增区间终点开闭', incRelation: '递增关系',
    decStart: '递减区间起点', decStartClosed: '递减区间起点开闭',
    decEnd: '递减区间终点', decEndClosed: '递减区间终点开闭', decRelation: '递减关系',
    maxValue: '最大值', maxAt: '最大值所在 x', maxRelation: '最大值的全域关系',
    minStatus: '最小值是否取得', lowerValue: '最小值或下确界',
    lowerRelation: '下界的全域关系', minWhere: '最小值所在位置'};
  const numberFields = new Set(['incStart', 'incEnd', 'decStart', 'decEnd',
    'maxValue', 'maxAt', 'lowerValue']);
  const fields = Object.keys(labels);
  function getMode(id) {
    const mode = modes.find(item => item.id === id);
    if (!mode) throw new RangeError('未知面积定义域');
    return mode;
  }
  function area(x) { return x * (6 - x); }
  function valueAt(id, x) {
    const mode = getMode(id);
    if (!Number.isFinite(x) || x < 0 || x > 6 || (!mode.endpointClosed && (x === 0 || x === 6))) return null;
    return Math.round(area(x) * 100) / 100;
  }
  function probe(id, x) {
    const mode = getMode(id);
    const value = valueAt(id, x);
    if (value === null) return {included: false, value: null,
      text: `x=${x} 不属于 ${mode.domain}；实际矩形的两边须大于 0。图像趋近 (0,0) 与 (6,0)，但面积 0 不会取得。`};
    return {included: true, value,
      text: `x=${x} 时面积 ${value} 平方米。${mode.id === 'extended' && (x === 0 || x === 6) ? '零边长是退化形状，不是实际矩形。' : '两边分别为 x 和 6−x 米。'}`};
  }
  function parseInteger(raw) {
    const text = String(raw ?? '').trim();
    if (!/^\d+$/.test(text)) return null;
    const value = Number(text);
    return Number.isSafeInteger(value) && value <= 9 ? value : null;
  }
  function check(id, answer) {
    const mode = getMode(id);
    const parsed = {};
    for (const field of fields) {
      const raw = answer?.[field];
      if (String(raw ?? '').trim() === '') return {status: 'incomplete', feedback: `请填写${labels[field]}。`};
      if (numberFields.has(field)) {
        parsed[field] = parseInteger(raw);
        if (parsed[field] === null) return {status: 'invalid', feedback: `${labels[field]}须为 0 至 9 的整数。`};
      } else parsed[field] = raw;
    }
    const expected = {incStart: 0, incStartClosed: mode.endpointClosed ? 'yes' : 'no',
      incEnd: 3, incEndClosed: 'yes', incRelation: 'lt',
      decStart: 3, decStartClosed: 'yes', decEnd: 6,
      decEndClosed: mode.endpointClosed ? 'yes' : 'no', decRelation: 'gt',
      maxValue: 9, maxAt: 3, maxRelation: 'le', minStatus: mode.minStatus,
      lowerValue: 0, lowerRelation: mode.id === 'real' ? 'gt' : 'ge', minWhere: mode.minWhere};
    const wrong = fields.find(field => parsed[field] !== expected[field]);
    const symbol = `∀x₁,x₂∈${mode.increasing}，x₁<x₂ ⇒ A(x₁)<A(x₂)；` +
      `∀x₁,x₂∈${mode.decreasing}，x₁<x₂ ⇒ A(x₁)>A(x₂)。` +
      `∀x∈${mode.domain}，A(x)≤A(3)=9 且 A(x)${mode.id === 'real' ? '>' : '≥'}0。`;
    const extrema = mode.id === 'real'
      ? '实际矩形面积 0<A(x)≤9；x=3 时最大值 9。没有最小值；0 是下确界：两端不可取，任意正面积附近还能找到更小的正面积。'
      : '扩展定义域上 0≤A(x)≤9；x=3 时最大值 9，x=0 和 x=6 时最小值 0。零边长只属数学扩展。';
    const detail = wrong === 'minStatus' && mode.id === 'real'
      ? '0 不属于实际矩形的值域，不能说取得最小值。'
      : '';
    return {status: wrong ? 'wrong' : 'correct', wrongField: wrong || null,
      feedback: `${wrong ? `请核对${labels[wrong]}。${detail}` : '表达正确。'}${symbol}` +
        `因为 A(x₂)−A(x₁)=(x₂−x₁)(6−x₁−x₂)，两个区间中差值符号相反。${extrema}`,
      symbol, extrema};
  }
  return Object.freeze({modes, getMode, valueAt, probe, check});
});
