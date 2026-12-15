(function () {
  'use strict';
  const model = window.CollisionModel;
  function draw(canvas, threshold) {
    const chart = document.getElementById('collision-chart');
    canvas.hidden = true;
    chart.hidden = false;
    chart.setAttribute('role','img');
    chart.setAttribute('aria-label','七次虚构碰撞的能量。当前示意阈值 ' + threshold + ' 千焦每摩尔。详细读数见判断表。');
    chart.innerHTML = '<style>#collision-chart .collision-row{display:grid;grid-template-columns:2em minmax(0,1fr) 3em;gap:6px;align-items:center;margin:10px 0}' +
      '#collision-chart .collision-track{height:18px;background:#334155;position:relative;border-left:2px solid #cbd5e1}' +
      '#collision-chart .collision-bar{height:100%}#collision-chart .collision-threshold{position:absolute;top:-3px;bottom:-3px;border-left:2px dashed #fff}' +
      '#collision-chart .collision-caption{line-height:1.6;margin:8px 0;color:#cbd5e1;font-size:14px}</style>' +
      '<p class="collision-caption">碰撞能量 / kJ·mol⁻¹</p>';
    for (const event of model.events) {
      const row = document.createElement('div'); row.className = 'collision-row';
      const name = document.createElement('span'); name.textContent = event.id;
      const track = document.createElement('div'); track.className = 'collision-track';
      const bar = document.createElement('div'); bar.className = 'collision-bar';
      bar.style.width = event.energy + '%'; bar.style.background = event.aligned ? '#34d399' : '#fb923c';
      const line = document.createElement('span'); line.className = 'collision-threshold'; line.style.left = threshold + '%';
      track.append(bar,line);
      const value = document.createElement('span'); value.textContent = event.energy;
      row.append(name,track,value); chart.append(row);
    }
    const caption = document.createElement('p'); caption.className = 'collision-caption';
    caption.textContent = '刻度从 0 到 100。虚线表示阈值 ' + threshold + '。绿色表示取向合适，橙色表示取向不合适。';
    chart.append(caption);
  }
  function mount(panel, canvas) {
    if (!model) { canvas.hidden = true; panel.textContent = '碰撞模型未加载，请刷新页面后重试。'; return; }
    panel.innerHTML = [
      '<style>#panelArea:has(.collision-lesson){max-height:none;overflow:visible}.collision-lesson fieldset{min-width:0;margin:12px 0;padding:10px;border:1px solid #64748b}.collision-lesson p{line-height:1.6;margin:8px 0}.collision-lesson label{display:block;margin:7px 0}.collision-lesson select,.collision-lesson button{max-width:100%;padding:8px;font:inherit}.collision-lesson button{cursor:pointer;color:#f1f5f9;background:#334155;border:1px solid #94a3b8;border-radius:6px}</style>',
      '<div class="collision-lesson"><h3>碰撞理论与条件判断</h3>',
      '<p>以下七次碰撞为固定的教学示意。简化规则要求能量达到阈值且取向合适。</p>',
      '<label>示意阈值 / kJ·mol⁻¹ <select id="collision-threshold"><option>40</option><option selected>60</option><option>80</option></select></label>',
      '<form id="collision-form"><fieldset><legend>选择符合两个条件的碰撞</legend><div id="collision-events"></div></fieldset>',
      '<fieldset><legend>F 的能量为 75，阈值为 60 时为何不符合？</legend>',
      '<label><input type="radio" name="reason" value="orientation"> 取向不合适</label>',
      '<label><input type="radio" name="reason" value="energy"> 能量不足</label></fieldset>',
      '<button type="submit">检查碰撞判断</button><p id="collision-feedback" role="status" aria-live="polite" tabindex="-1"></p></form>',
      '<p>真实反应的速率还取决于碰撞频率、能量分布与反应机理。这里的计数无法直接给出实际速率。</p></div>'
    ].join('');
    const find = id => panel.querySelector('#' + id);
    const events = find('collision-events');
    for (const event of model.events) {
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'checkbox'; input.name = 'event'; input.value = event.id;
      label.append(input, document.createTextNode(' ' + event.id + '　' + event.energy + ' kJ/mol，' + (event.aligned ? '取向合适' : '取向不合适')));
      events.append(label);
    }
    const threshold = find('collision-threshold'), form = find('collision-form'), feedback = find('collision-feedback');
    draw(canvas, Number(threshold.value));
    threshold.addEventListener('change', () => {
      form.reset(); feedback.textContent = ''; draw(canvas, Number(threshold.value));
    });
    form.addEventListener('input', () => { feedback.textContent = ''; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form), value = Number(threshold.value);
      feedback.textContent = model.check(value, data.getAll('event'), data.get('reason'))
        ? '正确。当前阈值下符合条件的有 ' + model.classify(value).length + ' 次。F 的取向不合适。'
        : '逐项核对能量和取向。F 在阈值 60 时能量足够，还需检查取向。';
      feedback.focus();
    });
  }
  window.CollisionLesson = {mount};
})();
