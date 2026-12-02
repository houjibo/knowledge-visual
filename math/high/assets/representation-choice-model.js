(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVRepresentationChoice = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const cases = Object.freeze([
    {
      id: 'measure', title: '读取模拟测量记录', variable: '天', output: '高度（厘米）',
      context: '一株植物在第 0 至第 4 天各测量一次，记录高度依次为 12.0、12.4、13.1、13.6、14.2 厘米。这些是模拟的逐日测量值，未给出天与高度之间的精确函数规律。要准确查出第 3 天记录的高度。',
      question: '第 3 天记录的高度是多少厘米？', answer: 13.6,
      representation: 'table', reason: 'record', mode: 'points',
      samples: [0, 1, 2, 3, 4], values: [12, 12.4, 13.1, 13.6, 14.2],
      formula: '未给定解析式；五个测量点不能唯一确定点与点之间或之外的高度。',
      graphDescription: '横轴是测量日，纵轴是高度（从 11.5 厘米起）；只画五个实测点，不连接成精确变化曲线。',
      explanation: '列表直接保留第 3 天的原始记录 13.6 厘米。点图能显示总体上升，但读精确记录不如列表；没有给定解析式，不能从五点推出唯一连续规律。'
    },
    {
      id: 'tank', title: '观察注水速率转折', variable: '分钟', output: '水量（升）',
      context: '从空箱开始连续注水：前 2 分钟每分钟增加 2 升，随后到第 4 分钟每分钟增加 1 升。要找水量增长变慢的时刻。',
      question: '从第几分钟开始增长变慢？', answer: 2,
      representation: 'graph', reason: 'trend', mode: 'line', samples: [0, 1, 2, 3, 4],
      formula: 'V(t)=2t（0≤t≤2）；V(t)=t+2（2<t≤4）。',
      graphDescription: '横轴是连续时间，纵轴是水量；折线在 (2,4) 连接，右侧斜率从 2 变为 1。',
      explanation: '图象的斜率在第 2 分钟由每分钟 2 升变为 1 升，转折一眼可见。列表给出采样时刻的数值，解析式也能精确计算并读出两段速率。'
    },
    {
      id: 'rental', title: '计算表外的连续费用', variable: '小时', output: '费用（元）',
      context: '一项设备租赁按连续时长计费，0 至 5 小时内费用为起步 2 元加每小时 3 元。表格只列整点时长。要精确计算 2.5 小时的费用。',
      question: '租用 2.5 小时应付多少元？', answer: 9.5,
      representation: 'formula', reason: 'calculate', mode: 'line', samples: [0, 1, 2, 3, 4, 5],
      formula: 'C(t)=2+3t，0≤t≤5；因此 C(2.5)=2+3×2.5=9.5。',
      graphDescription: '横轴是 0 至 5 小时的连续时长，纵轴是费用；线段经过所有表中整点，也包含 2.5 小时。',
      explanation: '解析式把有效输入 t=2.5 代入，精确得到 9.5 元。整点列表没有这一行；图象可估计 2.5 小时的费用，但精确计算以题给规则为准。'
    }
  ]);
  function getCase(id) {
    const item = cases.find(entry => entry.id === id);
    if (!item) throw new RangeError('未知表示任务');
    return item;
  }
  function valueAt(id, x) {
    const item = getCase(id);
    if (!Number.isFinite(x)) return null;
    if (id === 'measure') {
      const index = item.samples.indexOf(x);
      return index < 0 ? null : item.values[index];
    }
    if (id === 'tank') return x < 0 || x > 4 ? null : x <= 2 ? 2 * x : x + 2;
    return x < 0 || x > 5 ? null : 2 + 3 * x;
  }
  function tableFor(id) {
    return getCase(id).samples.map(input => ({input, output: valueAt(id, input)}));
  }
  function check(id, answer) {
    const item = getCase(id);
    if (!answer || !['table', 'graph', 'formula'].includes(answer.representation) ||
      !['record', 'trend', 'calculate'].includes(answer.reason) || String(answer.value ?? '').trim() === '') {
      return {status: 'incomplete', feedback: '请选择表示方法、依据，并填写数值判断。'};
    }
    const raw = String(answer.value).trim();
    if (!/^-?\d+(?:\.\d+)?$/.test(raw) || raw.length > 12) {
      return {status: 'invalid', feedback: '数值判断请填写普通十进制数字。'};
    }
    const value = Number(raw);
    const wrong = [];
    if (answer.representation !== item.representation) wrong.push('表示方法');
    if (answer.reason !== item.reason) wrong.push('选择依据');
    if (Math.abs(value - item.answer) > 1e-8) wrong.push('数值判断');
    return {status: wrong.length ? 'wrong' : 'correct', wrong,
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '判断正确。'}${item.explanation}`,
      table: tableFor(id)};
  }
  return Object.freeze({cases, getCase, valueAt, tableFor, check});
});
