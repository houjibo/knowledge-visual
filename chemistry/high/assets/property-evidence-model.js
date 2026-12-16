(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports) module.exports=model;
  if(root) root.HighChemistryProperties=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const choices=(pairs)=>pairs.map(([id,label])=>({id,label}));
  const plans=choices([
    ['both','分别取新样测 pH，并在另一份样品中观察加酸后的气体；用空白校验'],
    ['gas','只观察加酸后是否出现气泡'],
    ['acidph','只测加酸后的 pH'],
    ['calibrate','核实原样浓度，与同浓度参照比较；另取样观察加酸后的气体']
  ]);
  const tasks={
    carbonate:{
      name:'区分碳酸盐与碳酸氢盐',
      prompt:'候选为 25 °C、浓度均为 0.1 mol/L 的碳酸钠溶液和碳酸氢钠溶液。预测它们的性质，并选择能区分两者的模拟验证方案。',
      prediction:choices([
        ['bothgas','两者加酸均可产生 CO₂，碳酸钠溶液通常更显碱性'],
        ['oneg as','只有碳酸钠加酸产生 CO₂'],
        ['neutral','两者溶液均为中性，加酸也没有气体']
      ]), predictionAnswer:'bothgas', planAnswer:'both',
      records:[['样品 X','约 8.3','检出 CO₂'],['样品 Y','约 11.6','检出 CO₂']],
      conclusions:choices([
        ['xy','在给定候选与等浓度条件下，X 为碳酸氢钠，Y 为碳酸钠'],
        ['yx','X 为碳酸钠，Y 为碳酸氢钠'],
        ['gas','两者都有 CO₂，因此两者一定是同一种物质']
      ]), conclusionAnswer:'xy',
      explanation:'CO₃²⁻ 和 HCO₃⁻ 与酸反应均可产生 CO₂。等浓度条件下，原样 pH 可帮助区分这两个候选。'
    },
    chloride:{
      name:'区分氯化钠与碳酸氢钠',
      prompt:'候选为 25 °C、浓度均为 0.1 mol/L 的氯化钠溶液和碳酸氢钠溶液。预测性质，并选择可检验预测的模拟方案。',
      prediction:choices([
        ['different','碳酸氢钠溶液呈弱碱性且加酸可产生 CO₂，氯化钠无此产气反应'],
        ['same','两者加酸均产生 CO₂'],
        ['reverse','只有氯化钠加酸产生 CO₂']
      ]),predictionAnswer:'different',planAnswer:'both',
      records:[['样品 P','约 7.0','未检出 CO₂'],['样品 Q','约 8.3','检出 CO₂']],
      conclusions:choices([
        ['pq','在给定候选中，P 为氯化钠，Q 为碳酸氢钠'],
        ['qp','P 为碳酸氢钠，Q 为氯化钠'],
        ['unknown','即使限定这两个候选，也无法利用记录区分']
      ]),conclusionAnswer:'pq',
      explanation:'碳酸氢根与酸反应产生 CO₂。原样 pH 和气体记录共同支持给定候选中的判断。'
    },
    dilution:{
      name:'浓度未知时判断证据',
      prompt:'候选仍是碳酸钠溶液或碳酸氢钠溶液，样品浓度未知。先预测性质，再判断如何改进验证。',
      prediction:choices([
        ['bothgas','两者加酸均可产生 CO₂，原样 pH 还受浓度影响'],
        ['unique','只要原样 pH 为 8.3 就一定是碳酸氢钠'],
        ['gas','只有碳酸钠能与酸产生 CO₂']
      ]),predictionAnswer:'bothgas',planAnswer:'calibrate',
      records:[['未知样品','约 8.3','检出 CO₂']],
      conclusions:choices([
        ['limited','现有记录不足以唯一确定；需核实浓度并与同浓度参照比较'],
        ['bicarb','凭 pH 和产气即可确定为碳酸氢钠'],
        ['carbonate','凭产气即可确定为碳酸钠']
      ]),conclusionAnswer:'limited',
      explanation:'不同浓度可能改变碳酸盐溶液的 pH。产气也不能单独区分两个候选，需补充浓度证据。'
    }
  };
  function check(id,stage,answers){
    const task=Object.hasOwn(tasks,id)?tasks[id]:null;
    if(!task||!answers||!['plan','conclusion'].includes(stage)) return null;
    const expected=stage==='plan'?{prediction:task.predictionAnswer,plan:task.planAnswer}:{conclusion:task.conclusionAnswer};
    const fields=Object.entries(expected).map(([key,value])=>({key,correct:answers[key]===value}));
    return {correct:fields.every(f=>f.correct),fields};
  }
  return {tasks,plans,check};
});
