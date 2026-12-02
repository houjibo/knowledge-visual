(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  if (root) root.KVExponentialRateModel = model;
})(typeof window !== 'undefined' ? window : null, function () {
  const scenarios = Object.freeze({
    ideal: Object.freeze({
      label: '理想培养实验（模拟）',
      story: '某理想培养装置记录样本量。若要推算半小时，须额外假设任意等长时段有相同倍率、时段拼接时倍率相乘；这里只讨论 0～4 小时。',
      timeUnit: '小时', unit: '单位', values: Object.freeze([80, 120, 180, 270]),
      kind: 'exponential', initial: 80, change: 1.5, domain: 'real', reason: 'ratio', targetTime: 0.5
    }),
    rounds: Object.freeze({
      label: '整轮结算的数量（模拟）',
      story: '某模拟账户只在每轮结束时结算，下一轮保留上一轮的一半；第 0 轮为初始量。半轮没有结算值。',
      timeUnit: '轮', unit: '单位', values: Object.freeze([160, 80, 40, 20]),
      kind: 'exponential', initial: 160, change: 0.5, domain: 'integer', reason: 'ratio', targetTime: 4
    }),
    additive: Object.freeze({
      label: '固定增加的数量（模拟）',
      story: '某模拟账户只在每轮结束时增加固定数量；第 0 轮为初始量。',
      timeUnit: '轮', unit: '单位', values: Object.freeze([60, 90, 120, 150]),
      kind: 'linear', initial: 60, change: 30, domain: 'integer', reason: 'difference', targetTime: 4
    })
  });
  const tolerance = Object.freeze({initial: 0.01, change: 0.001, prediction: 0.1});

  function getScenario(id) {
    if (!Object.prototype.hasOwnProperty.call(scenarios, id)) throw new RangeError('请选择一个已列出的情境。');
    return scenarios[id];
  }

  function expected(scenario) {
    return scenario.kind === 'exponential'
      ? scenario.initial * Math.pow(scenario.change, scenario.targetTime)
      : scenario.initial + scenario.change * scenario.targetTime;
  }

  function format(value) { return Number(value.toPrecision(8)).toString(); }

  function check(id, answer) {
    let scenario;
    try { scenario = getScenario(id); }
    catch (error) { return {status: 'invalid', feedback: error.message}; }
    const fields = ['kind', 'initial', 'change', 'domain', 'reason', 'prediction'];
    if (!answer || fields.some(key => answer[key] === undefined || String(answer[key]).trim() === '')) {
      return {status: 'incomplete', feedback: '请先填完模型类别、初值、倍率或差额、时间范围、判断依据和预测值。'};
    }
    const initial = Number(answer.initial), change = Number(answer.change), prediction = Number(answer.prediction);
    if (![initial, change, prediction].every(Number.isFinite)) {
      return {status: 'invalid', feedback: '参数与预测量须为有限数值。'};
    }
    const wrong = [];
    if (answer.kind !== scenario.kind) wrong.push('模型类别');
    if (Math.abs(initial - scenario.initial) > tolerance.initial + 1e-12) wrong.push('初值');
    if (Math.abs(change - scenario.change) > tolerance.change + 1e-12) wrong.push(scenario.kind === 'linear' ? '每轮差额' : '每单位时间倍率');
    if (answer.domain !== scenario.domain) wrong.push('时间取值');
    if (answer.reason !== scenario.reason) wrong.push('判断依据');
    if (Math.abs(prediction - expected(scenario)) > tolerance.prediction + 1e-12) wrong.push('表外预测');
    const relationship = scenario.kind === 'exponential'
      ? `相邻比值均为 ${format(scenario.change)}，所以在已给整数时点符合固定倍率；初值 N₀=${scenario.initial} ${scenario.unit}，倍率 a=${format(scenario.change)}，模型 N(t)=N₀·a^t。`
      : `相邻差值均为 ${format(scenario.change)} ${scenario.unit}，比值依次为 ${format(scenario.values[1] / scenario.values[0])}、${format(scenario.values[2] / scenario.values[1])}、${format(scenario.values[3] / scenario.values[2])}，并不固定；初值 ${scenario.initial} ${scenario.unit}，模型 N(n)=${scenario.initial}+${scenario.change}n，不是指数模型。`;
    const scope = scenario.domain === 'real'
      ? `半小时预测约 ${format(expected(scenario))} ${scenario.unit}，仅在“任意等长时段有相同倍率，时段拼接时倍率相乘”的额外假设下成立。整数时点数据不能证明中间时刻的变化，更不能证明 4 小时后的长期规律。`
      : `只在非负整数轮次 n=0,1,2,… 结算；第 ${scenario.targetTime} 轮预测 ${format(expected(scenario))} ${scenario.unit}。半轮没有实际结算值，有限数据不能证明以后每轮都遵循该规律。`;
    return {status: wrong.length ? 'wrong' : 'correct', wrong, expectedPrediction: expected(scenario),
      feedback: `${wrong.length ? `请核对${wrong.join('、')}。` : '模型与预测正确。'}${relationship}${scope}`};
  }

  return Object.freeze({scenarios, tolerance, getScenario, expected, check, format});
});
