(function (root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.HighChemistryLabSafety = model;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
      Object.freeze(value);
      for (const child of Object.values(value)) deepFreeze(child);
    }
    return value;
  }

  const scenarios = deepFreeze([
    {
      id: 'unfamiliar-label',
      title: '化学品标识看不懂',
      prompt: '你遇到一个看不懂安全标识的化学品，实验说明也没有交代相关风险和防护安排。你先怎么做？',
      correctChoice: 'pause-and-ask',
      choices: [
        {id: 'guess-and-proceed', label: '按自己的经验选择普通手套，继续操作'},
        {id: 'pause-and-ask', label: '暂停，不开封或操作；请教师核对标签或安全资料和校内规程'},
        {id: 'smell-to-identify', label: '靠近闻气味，先判断它是什么'},
      ],
      feedback: '先让教师根据化学品标签或安全资料确认风险，并按本校规程决定是否开展及如何防护；不能凭经验猜测，也不能直接闻来辨认。',
    },
    {
      id: 'uncertain-waste',
      title: '废液类别不明确',
      prompt: '实验后，剩余液体的成分或回收类别不明确。怎样处理更稳妥？',
      correctChoice: 'pause-and-classify',
      choices: [
        {id: 'pour-into-sink', label: '倒入水槽，用水冲走'},
        {id: 'mix-waste', label: '与其他废液混合，之后再统一处理'},
        {id: 'pause-and-classify', label: '停止倾倒和混合，请教师确认类别，再按指定标识收集'},
      ],
      feedback: '废液需要按类别回收；成分或去向不明确时，先请教师按实验记录和校内规则确认。不能假定可排入水槽或可以与其他废液混合。',
    },
    {
      id: 'unknown-spill',
      title: '发现来源不明的泄漏',
      prompt: '你发现实验台上有来源不明的液体泄漏，不清楚其成分和风险。你应先做什么？',
      correctChoice: 'warn-and-report',
      choices: [
        {id: 'wipe-it', label: '用纸巾擦掉，再扔进普通垃圾桶'},
        {id: 'neutralize-it', label: '加入一种碱性药品试着中和'},
        {id: 'warn-and-report', label: '提醒同伴不要接触，立即报告教师并遵从本校应急安排'},
      ],
      feedback: '未知泄漏不能由学生自行清理或加药处理。先提醒他人避免接触、报告教师，并按学校应急安排行动。',
    },
  ]);

  function check(scenarioId, choiceId) {
    const scenario = scenarios.find(item => item.id === scenarioId);
    if (!scenario || !scenario.choices.some(choice => choice.id === choiceId)) {
      return {correct: false, error: 'unknown-choice', feedback: '未识别的情境或选项，请重新选择本题中的方案。'};
    }
    return {
      correct: choiceId === scenario.correctChoice,
      feedback: scenario.feedback,
    };
  }

  return Object.freeze({scenarios, check});
});
