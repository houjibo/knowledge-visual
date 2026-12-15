(() => {
  'use strict';
  if (!window.KVLinearCoefficients) return;
  const {contexts, checkNumber, evaluate} = window.KVLinearCoefficients;
  const byId = id => document.getElementById('linear-lab-' + id);
  const form = byId('form'), select = byId('context');
  const fields = [byId('k'), byId('b'), byId('prediction'), byId('domain')];
  const feedback = byId('feedback'), result = byId('result');
  const drafts = new Map();
  let current = select.value;

  function clear() {
    feedback.textContent = '';
    result.hidden = true;
    fields.forEach(field => field.removeAttribute('aria-invalid'));
  }

  function showContext(key) {
    current = key;
    const context = contexts[key], draft = drafts.get(key) || [];
    byId('record').textContent = context.record;
    byId('axes').textContent = 'x 表示' + context.xLabel + '，y 表示' + context.yLabel + '。';
    byId('question').textContent = '预测 x = ' + context.prediction + ' 时的 y 值。';
    fields.forEach((field, index) => { field.value = draft[index] || ''; });
    clear();
  }

  function draw(context, calculation) {
    const svg = byId('graph'), ns = 'http://www.w3.org/2000/svg';
    svg.replaceChildren();
    function element(tag, attrs, text) {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (text !== undefined) node.textContent = text;
      svg.append(node);
      return node;
    }
    const x = n => 44 + 284 * n / context.domain[1];
    const y = n => 192 - 158 * n / context.yMax;
    const line = (x1, y1, x2, y2, color, width) => element('line', {x1,y1,x2,y2,stroke:color,'stroke-width':width});
    for (let i = 0; i <= context.domain[1]; i += 2) {
      line(x(i), 34, x(i), 192, '#dbe4ed', 1);
      element('text', {x:x(i),y:209,'text-anchor':'middle'}, i);
    }
    for (let i = 0; i <= context.yMax; i += context.yMax / 4) {
      line(44, y(i), 328, y(i), '#dbe4ed', 1);
      element('text', {x:36,y:y(i)+4,'text-anchor':'end'}, i);
    }
    line(44, 34, 44, 192, '#344960', 2);
    line(44, 192, 328, 192, '#344960', 2);
    element('text', {x:44,y:22}, context.yLabel);
    element('text', {x:328,y:233,'text-anchor':'end'}, context.xLabel);
    const end = evaluate(context, context.domain[1]);
    line(x(0), y(calculation.b), x(context.domain[1]), y(end.y), '#245bc4', 3);
    for (const [px, py] of context.points) {
      element('circle', {cx:x(px),cy:y(py),r:5,fill:'#245bc4',stroke:'white','stroke-width':1});
    }
    element('circle', {cx:x(context.prediction),cy:y(calculation.y),r:6,fill:'#a34415',stroke:'white','stroke-width':1});
  }

  select.addEventListener('change', () => {
    drafts.set(current, fields.map(field => field.value));
    showContext(select.value);
  });
  form.addEventListener('input', clear);
  byId('reset').addEventListener('click', () => {
    drafts.delete(current);
    showContext(current);
    fields[0].focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    clear();
    const context = contexts[current];
    const expected = [context.k, context.b, evaluate(context, context.prediction).y];
    const prompts = ['先根据两点的变化求 k。', '把一个已知点代入求 b。', '用你的表达式计算预测值。'];
    for (let i = 0; i < 3; i++) {
      const check = checkNumber(fields[i].value, expected[i]);
      if (check !== 'correct') {
        fields[i].setAttribute('aria-invalid', 'true');
        feedback.textContent = check === 'format' ? '请填写带符号的整数或小数。' : prompts[i];
        return;
      }
    }
    if (fields[3].value !== 'bounded') {
      fields[3].setAttribute('aria-invalid', 'true');
      feedback.textContent = '检查情境的起点和终点，选择允许的范围。';
      return;
    }
    const calculation = evaluate(context, context.prediction);
    const [[x1, y1], [x2, y2]] = context.points;
    byId('working').textContent = 'k = (' + y2 + ' − ' + y1 + ')/(' + x2 + ' − ' + x1 + ') = ' + calculation.k
      + '，b = ' + y1 + ' − (' + calculation.k + ') × ' + x1 + ' = ' + calculation.b + '。';
    byId('answer').textContent = 'y = ' + calculation.k + 'x + ' + calculation.b + '，x = '
      + context.prediction + ' 时 y = ' + calculation.y + '。' + context.reason;
    draw(context, calculation);
    feedback.textContent = '系数、预测和情境范围均相符。';
    result.hidden = false;
  });
  showContext(current);
  byId('submit').disabled = false;
  byId('reset').disabled = false;
  byId('load').hidden = true;
})();
