(function () {
  'use strict';
  const model = window.CatalysisModel;

  function draw(canvas, p, showCatalyst, highlight) {
    const ctx = canvas.getContext('2d');
    const x = t => 75 + t * 470;
    const y = e => 395 - (e + 60) * 350 / 200;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = '15px sans-serif';
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#94a3b8';
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(60, 35); ctx.lineTo(60, 410); ctx.lineTo(565, 410); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillText('相对能量 / kJ·mol⁻¹', 70, 25);
    ctx.textAlign = 'center';
    ctx.fillText('反应进程', 310, 448);
    for (const value of [0, p.product]) {
      ctx.strokeStyle = '#64748b';
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(60, y(value)); ctx.lineTo(555, y(value)); ctx.stroke();
    }
    ctx.setLineDash([]);
    function path(peak, color, dashed, dim) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = dim ? 0.55 : 1;
      ctx.lineWidth = dim ? 2 : 3;
      ctx.setLineDash(dashed ? [8, 5] : []);
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const base = t <= 0.5 ? p.reactant : p.product;
        const e = base + (peak - base) * Math.sin(Math.PI * t);
        if (i === 0) ctx.moveTo(x(t), y(e)); else ctx.lineTo(x(t), y(e));
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    }
    path(p.uncatalyzed.peak, '#fb923c', false, highlight === 'catalyzed');
    if (showCatalyst) path(p.catalyzed.peak, '#34d399', true, highlight === 'uncatalyzed');
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText('反应物 ' + p.reactant, 77, y(p.reactant) - 10);
    ctx.textAlign = 'right';
    ctx.fillText('生成物 ' + p.product, 545, y(p.product) + 19);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fdba74';
    ctx.fillText(String(p.uncatalyzed.peak), x(0.5), y(p.uncatalyzed.peak) - 8);
    if (showCatalyst) {
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText(String(p.catalyzed.peak), x(0.5) + 32, y(p.catalyzed.peak) + 5);
    }
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '简化能量图。反应物 ' + p.reactant + '，生成物 ' + p.product +
      '，无催化峰值 ' + p.uncatalyzed.peak +
      (showCatalyst ? '，催化峰值 ' + p.catalyzed.peak : '') + '，单位千焦每摩尔。');
  }

  function mount(panel, canvas, mode) {
    if (!model) {
      panel.textContent = '催化模型未加载，请刷新页面后重试。';
      canvas.hidden = true;
      return;
    }
    const values = Object.assign({}, model.example);
    let highlight = 'uncatalyzed';
    let showCatalyst = true;
    const isEnergy = mode === 'energy';
    panel.innerHTML = [
      '<h3>' + (isEnergy ? '反应能量路径' : '催化机理与平衡') + '</h3>',
      '<p>同一反应在固定温度下的单峰示意。实际机理可能包含多个步骤。</p>',
      isEnergy
        ? '<div class="catalysis-controls"><label>生成物相对能量 <input id="cat-delta" type="range" min="-40" max="40" step="5"></label><label>无催化峰值 <input id="cat-forward" type="range" min="40" max="120" step="5"></label><label>催化峰值 <input id="cat-peak" type="range" step="5"></label><label><input id="cat-visible" type="checkbox" checked> 显示催化路径</label></div>'
        : '<div class="mode-switch"><button type="button" id="cat-uncatalyzed">突出无催化路径</button><button type="button" id="cat-catalyzed">突出催化路径</button></div>',
      '<p class="catalysis-key">橙色实线表示无催化路径，绿色虚线表示催化路径。</p>',
      '<div class="concept-card" id="cat-readings" role="status" aria-live="polite"></div>',
      '<p>催化剂可参与反应步骤并在总过程中再生。它改变反应路径，使正逆反应都加快。固定温度下平衡常数不变。</p>',
      isEnergy ? '' : [
        '<form id="cat-form"><fieldset><legend>核对催化后的判断</legend>',
        '<p><label>逆向势垒（kJ/mol） <input id="cat-reverse" type="text" inputmode="numeric" size="4" autocomplete="off"></label></p>',
        '<p>平衡常数 <label><input type="radio" name="equilibrium" value="same"> 不变</label> <label><input type="radio" name="equilibrium" value="change"> 改变</label></p>',
        '<p>同温度下理想气体反应物的平均平动动能 <label><input type="radio" name="motion" value="same"> 不变</label> <label><input type="radio" name="motion" value="change"> 加快</label></p>',
        '</fieldset><button type="submit">检查判断</button></form><p id="cat-feedback" role="status" aria-live="polite" tabindex="-1"></p>'
      ].join('')
    ].join('');

    const find = selector => panel.querySelector(selector);
    function render() {
      const p = model.profile(values.delta, values.forward, values.catalyzed);
      if (!p) return;
      draw(canvas, p, showCatalyst, highlight);
      find('#cat-readings').textContent =
        '反应物 0，生成物 ' + p.product + '，能量差 ' + p.delta + ' kJ/mol。' +
        '无催化正向 ' + p.uncatalyzed.forward + '，逆向 ' + p.uncatalyzed.reverse + ' kJ/mol。' +
        (showCatalyst ? '催化正向 ' + p.catalyzed.forward + '，逆向 ' + p.catalyzed.reverse + ' kJ/mol。' : '');
      if (!isEnergy) {
        find('#cat-uncatalyzed').setAttribute('aria-pressed', String(highlight === 'uncatalyzed'));
        find('#cat-catalyzed').setAttribute('aria-pressed', String(highlight === 'catalyzed'));
      }
    }

    if (isEnergy) {
      const delta = find('#cat-delta'), forward = find('#cat-forward'), peak = find('#cat-peak');
      function sync() {
        forward.min = String(Math.max(40, values.delta + 10));
        values.forward = Math.max(Number(forward.min), values.forward);
        peak.min = String(Math.max(0, values.delta) + 5);
        peak.max = String(values.forward - 5);
        values.catalyzed = Math.max(Number(peak.min), Math.min(Number(peak.max), values.catalyzed));
        delta.value = values.delta; forward.value = values.forward; peak.value = values.catalyzed;
        render();
      }
      delta.addEventListener('input', () => { values.delta = Number(delta.value); sync(); });
      forward.addEventListener('input', () => { values.forward = Number(forward.value); sync(); });
      peak.addEventListener('input', () => { values.catalyzed = Number(peak.value); sync(); });
      find('#cat-visible').addEventListener('change', event => { showCatalyst = event.target.checked; render(); });
      sync();
    } else {
      find('#cat-uncatalyzed').addEventListener('click', () => { highlight = 'uncatalyzed'; render(); });
      find('#cat-catalyzed').addEventListener('click', () => { highlight = 'catalyzed'; render(); });
      find('#cat-form').addEventListener('input', () => { find('#cat-feedback').textContent = ''; });
      find('#cat-form').addEventListener('submit', event => {
        event.preventDefault();
        const form = event.currentTarget;
        const reverse = find('#cat-reverse').value;
        const equilibrium = form.elements.equilibrium.value;
        const motion = form.elements.motion.value;
        find('#cat-feedback').textContent = model.checkAnswer(reverse, equilibrium, motion)
          ? '正确。逆向势垒为 50 − (−40) = 90 kJ/mol。平衡常数和同温度下理想气体反应物的平均平动动能不变。'
          : '再用催化峰值减去生成物能量，并核对固定温度下平衡与平均平动动能的含义。';
        find('#cat-feedback').focus();
      });
      render();
    }
  }

  window.CatalysisLesson = {mount};
})();
