(() => {
  'use strict';
  const model = window.OperationCheckModel;
  const form = document.getElementById('oc-form');
  const feedback = document.getElementById('oc-feedback');
  const next = document.getElementById('oc-next');
  const reset = document.getElementById('oc-reset');
  const save = document.getElementById('oc-save');
  const result = document.getElementById('oc-solution');
  const fields = ['op','result','inverseOp','left','right','checked'];
  let index = 0, passed = false, finished = false;
  if (!model || typeof PageProgress === 'undefined') {
    feedback.textContent = '练习脚本暂不可用，请刷新后重试。';
    return;
  }
  function show() {
    const p = model.problems[index];
    document.getElementById('oc-count').textContent = `第 ${index+1} 题 / 共 ${model.problems.length} 题`;
    document.getElementById('oc-question').textContent = p.text;
    form.reset();
    fields.forEach(id => { document.getElementById('oc-'+id).disabled = false; });
    passed = false;
    next.disabled = true;
    next.textContent = index === model.problems.length-1 ? '完成练习' : '下一题';
    result.hidden = true;
    feedback.textContent = '选择运算，填写结果，再写出逆运算验算。';
  }
  function draw(p,c) {
    const box = document.getElementById('oc-diagram');
    box.replaceChildren();
    const groups = p.op === '+' ? [p.a,p.b] : p.op === '−' ? [c,p.b] :
      p.op === '×' ? Array(p.a).fill(p.b) :
      p.group === 'share' ? Array(p.b).fill(c) : Array(c).fill(p.b);
    for (const [i,n] of groups.entries()) {
      const group = document.createElement('div');
      group.className = 'oc-group';
      const label = document.createElement('span');
      label.textContent = p.op === '+' || p.op === '−' ? `部分 ${i+1} · ${n}` : `第 ${i+1} 组 · ${n}`;
      group.append(label);
      const dots = document.createElement('span');
      dots.className = 'oc-dots';
      dots.setAttribute('aria-hidden','true');
      for (let j=0;j<n;j++) {
        const dot = document.createElement('i');
        dots.append(dot);
      }
      group.append(dots);
      box.append(group);
    }
    box.setAttribute('aria-label', '数量图，' + groups.join('，') + '，共 ' + groups.reduce((a,b)=>a+b,0));
  }
  function record() {
    const saved = PageProgress.markDone('intro-to-division');
    feedback.textContent = saved ? '八题完成，已记录本机学习进度。' : '八题完成，本机进度暂未保存。';
    save.hidden = !!saved;
  }
  form.addEventListener('input', () => {
    if (finished) return;
    passed = false;
    next.disabled = true;
    result.hidden = true;
    feedback.textContent = '答案已修改，请重新检查。';
  });
  form.addEventListener('change', () => {
    if (!finished) {
      passed = false;
      next.disabled = true;
      result.hidden = true;
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (finished) return;
    const answer = Object.fromEntries(fields.map(id => {
      const el = document.getElementById('oc-'+id);
      return [id,el.tagName === 'SELECT' ? el.value : el.valueAsNumber];
    }));
    const p = model.problems[index];
    const check = model.evaluate(p,answer);
    passed = check.correct;
    next.disabled = !passed;
    result.hidden = !passed;
    if (!check.valid) feedback.textContent = '请选择运算，并在每个空格填写 0 到 100 的整数。';
    else if (!check.operation) feedback.textContent = '再读题目，想想已知的数量怎样组成或分开。';
    else if (!check.result) feedback.textContent = '运算选择正确，请重新计算结果。';
    else if (!check.inverse) feedback.textContent = '结果正确，请用逆运算还原原来的数量。';
    else {
      const c = model.solution(p).result;
      feedback.textContent = '两次计算都正确，可以继续。';
      document.getElementById('oc-equations').textContent =
        `${p.a} ${p.op} ${p.b} = ${c}（${p.unit}）。验算 ${answer.left} ${answer.inverseOp} ${answer.right} = ${answer.checked}。`;
      draw(p,c);
    }
  });
  next.addEventListener('click', () => {
    if (!passed || finished) return;
    if (index < model.problems.length-1) {
      index++;
      show();
      document.getElementById('oc-question').focus();
    } else {
      finished = true;
      fields.forEach(id => { document.getElementById('oc-'+id).disabled = true; });
      form.querySelector('button[type="submit"]').disabled = true;
      next.disabled = true;
      record();
    }
  });
  reset.addEventListener('click', () => {
    index = 0; finished = false; save.hidden = true;
    form.querySelector('button[type="submit"]').disabled = false;
    show();
  });
  save.addEventListener('click', record);
  reset.disabled = false;
  form.querySelector('button[type="submit"]').disabled = false;
  show();
})();
