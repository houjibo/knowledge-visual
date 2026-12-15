(function(root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.AgentEnvironmentsModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const scenarios = [
    {
      id: 'thermostat', title: '恒温器',
      state: '室温和加热器开关',
      observation: '每次都读到准确室温和开关状态。',
      transition: '开加热器下一分钟升 1°C，关加热器下降 1°C。当前状态与动作确定下一状态。',
      policy: '每次只看当前室温。低于 20°C 就开加热器，否则关闭。',
      example: {state:'19°C，开关关闭', reading:'19°C，开关关闭', action:'打开加热器', outcomes:['20°C，开关打开']},
      observability: 'full', dynamics: 'deterministic', agent: 'reflex',
      reasons: ['任务所需的室温和开关状态都可读。', '规则给出唯一的下一状态。', '当前读数直接触发固定动作。']
    },
    {
      id: 'delivery', title: '仓库送货车',
      state: '车所在路口、两扇门的开闭和收货点',
      observation: '车读到自身路口和附近门的状态，远处的门看不到。地图给出可走的路。',
      transition: '每一步沿选定道路移动一个路口，门开时可通过，关时停下。门在本次任务中保持原状。',
      policy: '车维护已知门状态，搜索到收货点的路线。到门前读状态，遇关闭的门就重新规划。',
      example: {state:'位于 A，近门开、远门关', reading:'位于 A，近门开', action:'通过近门', outcomes:['到达 B，门状态不变']},
      observability: 'partial', dynamics: 'deterministic', agent: 'goal',
      reasons: ['远处门的状态影响通行，当前无法读到。', '给定门状态和动作，移动结果唯一。', '车为到达收货点规划并在需要时改路线。']
    },
    {
      id: 'dispatch', title: '配送路线选择',
      state: '车的位置、两条可选路线的当前路况和剩余时间',
      observation: '系统读到任务状态中的位置、当前路况和剩余时间。',
      transition: '选近路有 1/2 概率用 2 分钟、1/2 概率用 10 分钟。选远路固定用 6 分钟。',
      policy: '系统按给定收益计算两路的期望收益并选择较高者。每分钟扣 1 分，超时另扣 8 分。',
      example: {state:'路口，两路畅通，剩余 5 分钟', reading:'路口，两路畅通，剩余 5 分钟', action:'选近路', outcomes:['用时 2 分钟（1/2）','用时 10 分钟（1/2）']},
      observability: 'full', dynamics: 'stochastic', agent: 'utility',
      reasons: ['当前任务状态全部可读。未来随机结果尚未发生。', '同一状态选近路可能产生两种时长。', '系统比较含超时惩罚的期望收益。']
    },
    {
      id: 'greenhouse', title: '温室浇水',
      state: '土壤实际含水量和水箱余量',
      observation: '含水量低于 4 单位报告偏干，否则报告偏湿。传感器还读出水箱余量，无法读出准确含水量。',
      transition: '开阀消耗 1 单位水，受随机蒸发影响，含水量可能增加 1 或 2 单位。关阀时状态不变。',
      policy: '控制器只按当前读数行动。偏干且水箱有水就开阀，否则关阀。',
      example: {state:'含水量 2，水箱 3', reading:'偏干，水箱 3', action:'打开阀门', outcomes:['含水量 3，水箱 2','含水量 4，水箱 2']},
      observability: 'partial', dynamics: 'stochastic', agent: 'reflex',
      reasons: ['偏干或偏湿的读数隐藏了准确含水量。', '同一状态开阀可能有不同的含水量增量。', '固定规则根据当前读数开关阀门。']
    }
  ];
  const choices = {
    observability: ['full', 'partial'],
    dynamics: ['deterministic', 'stochastic'],
    agent: ['reflex', 'goal', 'utility']
  };
  function getScenario(id) {
    const s = scenarios.find(item => item.id === id);
    if (!s) throw new Error('Unknown scenario');
    return s;
  }
  function evaluate(id, answers) {
    const s = getScenario(id);
    const fields = Object.keys(choices);
    const results = fields.map(field => {
      if (!choices[field].includes(answers[field])) throw new Error('Invalid answer');
      return {field, correct: answers[field] === s[field], expected: s[field], reason: s.reasons[fields.indexOf(field)]};
    });
    return {correct: results.every(result => result.correct), results};
  }
  return {scenarios, choices, getScenario, evaluate};
});
