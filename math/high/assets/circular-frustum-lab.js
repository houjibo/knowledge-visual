(function (root) {
  'use strict';
  root.KVCircularFrustumLab = Object.freeze({create});
  function create({host, getSnapshot, setOpenTop, onReveal}) {
    const M = root.KVSolidGeometry;
    const $ = id => host.querySelector('#circular-' + id);
    let answers = {}, reference = false, feedback = '', parts = null, passed = false;
    const choices = {
      dimensions: [['inner', '给定内半径与内高'], ['outer', '未知壁厚的外半径与外高']],
      method: [['difference', 'πR²H/3 − πr²(H−h)/3'], ['cylinder', 'πR²h'], ['average', 'π(R²+r²)h/2']],
      areaBasis: [['lateral-small', '侧面＋下底小圆'], ['lateral-both', '侧面＋上下两底圆'], ['lateral', '只有侧面']],
      volumeUnit: [['mL', 'mL（与cm³同数）'], ['cm2', 'cm²']],
      areaUnit: [['cm2', 'cm²'], ['cm3', 'cm³']],
      assumption: [['thin-wall', '薄壁理想表面，忽略接缝/翻边/损耗'], ['exact', '真实商品的精确材料采购量']]
    };
    function reset() { answers = {}; reference = false; feedback = ''; parts = null; passed = false; }
    function invalidate() {
      reference = false; passed = false; parts = null;
      feedback = '尺寸或封口已变化，保留填值供比较，请重新计算并核对。';
      host.querySelectorAll('[data-circular-answer]').forEach(e => e.removeAttribute('aria-invalid'));
    }
    function mount() {
      host.innerHTML = '<section class="frustum-task" id="circular-task" aria-labelledby="circular-title">' +
        '<h2 id="circular-title">圆台容器：自己算容量与表面</h2>' +
        '<p class="solid-note">自编理想模型，上底大圆、下底小圆。图上一长度单位＝10cm，给定尺寸均为内尺寸；满口容量不含壁厚。<a href="#panel">返回尺寸与视图</a></p>' +
        '<label class="solid-note" for="circular-closure">容器封口 <select id="circular-closure"><option value="closed">封闭（上下两底）</option><option value="open">上开口（保留下底）</option></select></label>' +
        '<p class="solid-note" id="circular-dimensions"></p>' +
        '<p class="solid-note">先用相似关系 H−h=qH 补全大锥，再减去小锥；母线s²=h²+(R−r)²。容量按长度比例的三次方换算，面积按二次方换算。</p>' +
        '<div class="frustum-fields">' + Object.entries(M.circularFields).map(([key, label]) =>
          '<label for="circular-answer-' + key + '">' + label + (choices[key] ?
            '<select id="circular-answer-' + key + '" data-circular-answer="' + key + '" aria-describedby="circular-rule circular-feedback"><option value="">请选择</option>' + choices[key].map(([v, text]) => '<option value="' + v + '">' + text + '</option>').join('') + '</select>' :
            '<input type="text" inputmode="decimal" maxlength="32" id="circular-answer-' + key + '" data-circular-answer="' + key + '" aria-describedby="circular-rule circular-feedback">') + '</label>'
        ).join('') + '</div>' +
        '<p class="solid-note" id="circular-rule">计算器先算后填正十进制数，mL和cm²的数值误差均≤0.001。面积仅为薄壁理想几何估计，忽略壁厚、接缝、翻边、损耗；不能当真实采购量。未知壁厚的外尺寸不能直接算可装容量。</p>' +
        '<div class="toggle-row"><button type="button" class="toggle-btn" id="circular-check">核对我的计算</button><button type="button" class="toggle-btn" id="circular-reveal">查看参考计算</button></div>' +
        '<p class="solid-note" id="circular-feedback" role="status" tabindex="-1"></p><ol class="solid-note" id="circular-reference" hidden></ol></section>';
      $('closure').value = getSnapshot().circular.openTop ? 'open' : 'closed';
      $('closure').addEventListener('change', e => setOpenTop(e.target.value === 'open'));
      for (const input of host.querySelectorAll('[data-circular-answer]')) {
        const key = input.dataset.circularAnswer;
        input.value = answers[key] || '';
        if (parts) input.setAttribute('aria-invalid', String(!parts[key]));
        input.addEventListener('input', () => {
          answers[key] = input.value; parts = null; passed = false; feedback = '';
          host.querySelectorAll('[data-circular-answer]').forEach(e => e.removeAttribute('aria-invalid'));
          render();
        });
      }
      $('reveal').addEventListener('click', () => { reference = true; passed = false; feedback = '已显示当前参考；本任务不记录主题完成，数值相符也不代表一般推导已掌握。'; onReveal(); });
      $('check').addEventListener('click', () => {
        const state = getSnapshot(), result = M.checkCircular(state.params, state.circular.openTop, answers);
        passed = false;
        if (!result.valid) {
          feedback = result.message; render();
          const input = $('answer-' + result.invalid[0]); input.setAttribute('aria-invalid', 'true'); input.focus();
          return;
        }
        reference = true; parts = result.parts; passed = result.passed;
        feedback = Object.entries(parts).map(([key, value]) => M.circularFields[key] + '：' + (value ? '相符' : '请核对')).join('；') + '。' +
          (passed ? '本次数值、依据与单位相符；请再说明相似和所保留的面。' : '请结合参考步骤重新计算。');
        host.querySelectorAll('[data-circular-answer]').forEach(e => e.setAttribute('aria-invalid', String(!parts[e.dataset.circularAnswer])));
        onReveal(); $('feedback').focus();
      });
      render();
    }
    function render() {
      if (!$('task')) return;
      const state = getSnapshot(), f = state.circular;
      if (!f) return;
      const fmt = n => Number(n.toFixed(3));
      $('dimensions').textContent = '上内半径 ' + fmt(f.R * 10) + 'cm，下内半径 ' + fmt(f.r * 10) + 'cm，内高 ' + fmt(f.h * 10) + 'cm；' + (f.openTop ? '上开口，面积只保留侧面和下底小圆。' : '封闭，面积保留侧面和上下两底圆。');
      const list = $('reference'); list.replaceChildren(); list.hidden = !reference;
      if (reference) for (const text of [
        '模型补全高H≈' + f.largeHeight.toFixed(3) + '、小锥高≈' + f.smallHeight.toFixed(3) + '；V=πR²H/3−πr²(H−h)/3≈' + state.volume.toFixed(6) + '立方单位。',
        '一长度单位=10cm，V乘10³；满口容量≈' + f.capacityML.toFixed(3) + 'cm³，即同数mL。',
        '侧面面积≈' + f.lateral.toFixed(6) + '平方单位；' + (f.openTop ? '仅加下底πr²。' : '加上下两底πR²+πr²。'),
        '当前面积乘10²≈' + f.areaCM2.toFixed(3) + 'cm²；这是薄壁理想几何估计。'
      ]) { const item = document.createElement('li'); item.textContent = text; list.append(item); }
      $('feedback').textContent = feedback; $('feedback').classList.toggle('frustum-correct', passed);
    }
    return Object.freeze({mount, render, reset, invalidate, get reference() { return reference; }});
  }
})(window);
