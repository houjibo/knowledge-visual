(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVPiecewiseModelBuilder = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const scenarios = Object.freeze([
    {id: 'taxi', title: '出租车分段计费', variable: 'd', unit: '千米', kind: 'continuous',
      context: '一趟车行驶距离不超过 8 千米。行驶距离大于 0 且不超过 3 千米，车费固定 10 元；超过 3 千米后，每多 1 千米在 10 元基础上加 2 元。距离按连续量建模。',
      start: 0, startClosed: false, end: 8, endClosed: true, boundary: 3,
      first: [0, 10], second: [2, 4], tableInputs: [2.9, 3, 3.1]},
    {id: 'print', title: '按页印刷计费', variable: 'p', unit: '页', kind: 'discrete',
      context: '印刷 1 至 15 页（只接收整数页数）：前 10 页每页 2 元；超过 10 页后，前 10 页仍收 20 元，额外每页收 1 元。',
      start: 1, startClosed: true, end: 15, endClosed: true, boundary: 10,
      first: [2, 0], second: [1, 10], tableInputs: [9, 10, 11]}
  ]);
  const fields = ['start', 'end', 'boundary', 'firstSlope', 'firstIntercept', 'secondSlope', 'secondIntercept'];
  const labels = {kind: '变量类型', start: '定义域起点', startClosed: '起点开闭', end: '定义域终点',
    endClosed: '终点开闭', boundary: '分界点', boundaryBranch: '分界点所属段',
    firstSlope: '前段斜率', firstIntercept: '前段常数项',
    secondSlope: '后段斜率', secondIntercept: '后段常数项'};
  function getScenario(id) {
    const scenario = scenarios.find(item => item.id === id);
    if (!scenario) throw new RangeError('未知建模情境');
    return scenario;
  }
  function parseInteger(raw) {
    const text = String(raw ?? '').trim();
    if (!/^-?\d+$/.test(text)) return null;
    const value = Number(text);
    return Number.isSafeInteger(value) && Math.abs(value) <= 100 ? value : null;
  }
  function valueAt(id, x) {
    const s = getScenario(id);
    if (!Number.isFinite(x) || x < s.start || x > s.end ||
      (x === s.start && !s.startClosed) || (x === s.end && !s.endClosed) ||
      (s.kind === 'discrete' && !Number.isInteger(x))) return null;
    const [slope, intercept] = x <= s.boundary ? s.first : s.second;
    return Math.round((slope * x + intercept) * 100) / 100;
  }
  function check(id, answer) {
    const s = getScenario(id);
    const parsed = {};
    for (const field of fields) {
      if (String(answer?.[field] ?? '').trim() === '')
        return {status: 'incomplete', feedback: `请填写${labels[field]}。`};
      parsed[field] = parseInteger(answer[field]);
      if (parsed[field] === null) return {status: 'invalid', feedback: `${labels[field]}须为 −100 至 100 的整数。`};
    }
    for (const field of ['kind', 'startClosed', 'endClosed', 'boundaryBranch']) {
      if (!['continuous', 'discrete', 'yes', 'no', 'first', 'second'].includes(answer?.[field]))
        return {status: 'incomplete', feedback: `请选择${labels[field]}。`};
    }
    const expected = {kind: s.kind, start: s.start, startClosed: s.startClosed ? 'yes' : 'no',
      end: s.end, endClosed: s.endClosed ? 'yes' : 'no', boundary: s.boundary,
      boundaryBranch: 'first', firstSlope: s.first[0], firstIntercept: s.first[1],
      secondSlope: s.second[0], secondIntercept: s.second[1]};
    const wrong = Object.keys(expected).find(field => (field in parsed ? parsed[field] : answer[field]) !== expected[field]);
    const rule = `${s.start}${s.startClosed ? '≤' : '<'}${s.variable}≤${s.boundary} 时 ${s.first[0]}${s.variable}+${s.first[1]}；${s.boundary}<${s.variable}≤${s.end} 时 ${s.second[0]}${s.variable}+${s.second[1]}`;
    const explanation = id === 'taxi'
      ? '前段为固定 10 元，超出 3 千米的费用为 10+2(d−3)=2d+4；d=0 不在定义域。'
      : '前 10 页收 2p 元，之后总费为 20+(p−10)=p+10 元；p 只取 1 至 15 的整数。';
    return {status: wrong ? 'wrong' : 'correct', scenario: s, wrongField: wrong || null,
      feedback: `${wrong ? `请核对${labels[wrong]}。` : '模型正确。'}${explanation}规则：${rule}。`,
      table: s.tableInputs.map(input => ({input, value: valueAt(id, input)}))};
  }
  return Object.freeze({scenarios, getScenario, parseInteger, valueAt, check});
});
