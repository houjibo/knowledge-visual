(function(root, factory) {
  const model = factory();
  if (typeof module === 'object' && module.exports) module.exports = model;
  else root.OperationCheckModel = model;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const problems = [
    {id:'join', text:'书架上有 8 本书，又放上 5 本。现在有多少本？', a:8, b:5, op:'+', unit:'本'},
    {id:'share', text:'把 12 张卡片平均分给 3 人。每人分到多少张？', a:12, b:3, op:'÷', unit:'张', group:'share'},
    {id:'take', text:'盒里有 15 支铅笔，拿走 6 支。还剩多少支？', a:15, b:6, op:'−', unit:'支'},
    {id:'groups', text:'每袋装 4 个橘子，装满 3 袋。共有多少个橘子？', a:3, b:4, op:'×', unit:'个'},
    {id:'difference', text:'小林有 9 枚书签，小雨有 5 枚。小林比小雨多多少枚？', a:9, b:5, op:'−', unit:'枚'},
    {id:'group-size', text:'每盒放 5 个球，20 个球能装满几盒？', a:20, b:5, op:'÷', unit:'盒', group:'groups'},
    {id:'combine', text:'上午种了 7 棵树，下午种了 6 棵。两次共种多少棵？', a:7, b:6, op:'+', unit:'棵'},
    {id:'rows', text:'花圃有 4 行，每行种 5 朵花。共有多少朵花？', a:4, b:5, op:'×', unit:'朵'}
  ];
  const ops = ['+', '−', '×', '÷'];
  function calculate(a, op, b) {
    if (op === '+') return a+b;
    if (op === '−') return a-b;
    if (op === '×') return a*b;
    if (op === '÷' && b !== 0) return a/b;
    return NaN;
  }
  function solution(p) {
    const c = calculate(p.a,p.op,p.b);
    const inverse = {
      '+': [['−',c,p.a,p.b],['−',c,p.b,p.a]],
      '−': [['+',c,p.b,p.a],['+',p.b,c,p.a]],
      '×': [['÷',c,p.a,p.b],['÷',c,p.b,p.a]],
      '÷': [['×',c,p.b,p.a],['×',p.b,c,p.a]]
    }[p.op];
    return {result:c, inverse};
  }
  function evaluate(p, answer) {
    const numbers = [answer.result,answer.left,answer.right,answer.checked];
    if (!ops.includes(answer.op) || !ops.includes(answer.inverseOp) ||
        !numbers.every(n => Number.isSafeInteger(n) && n >= 0 && n <= 100))
      return {valid:false, correct:false};
    const s = solution(p);
    const operation = answer.op === p.op;
    const result = operation && answer.result === s.result;
    const inverse = result && s.inverse.some(([op,left,right,checked]) =>
      answer.inverseOp === op && answer.left === left && answer.right === right && answer.checked === checked);
    return {valid:true, operation, result, inverse, correct:operation && result && inverse};
  }
  return {problems, ops, calculate, solution, evaluate};
});
