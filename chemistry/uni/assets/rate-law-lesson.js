(function () {
  'use strict';
  const model = window.RateLawModel;
  function mount(panel,canvas) {
    document.getElementById('legendArea').hidden = true;
    canvas.hidden = true;
    if (!model) { panel.textContent = '速率方程模型未加载，请刷新页面后重试。'; return; }
    const chart = document.getElementById('rate-law-chart');
    chart.hidden = false;
    chart.innerHTML = '<style>#rate-law-chart .rate-row{padding:10px 0;border-bottom:1px solid #475569;line-height:1.6}' +
      '#rate-law-chart .rate-track{height:12px;background:#334155;margin-top:5px}' +
      '#rate-law-chart .rate-bar{height:100%;background:#60a5fa}</style>' +
      '<h3>同温度下的初始速率</h3><p>浓度单位 mol/L，速率单位 mol/(L·s)。条形从 0 开始，满刻度为 0.16。</p>';
    for (const e of model.experiments) {
      const row = document.createElement('div'); row.className='rate-row';
      const text = document.createElement('div');
      text.textContent = '实验 ' + e.id + '　[A] ' + e.a.toFixed(1) + '　[B] ' + e.b.toFixed(1) + '　速率 ' + e.rate.toFixed(2);
      const track = document.createElement('div'); track.className='rate-track'; track.setAttribute('aria-hidden','true');
      const bar = document.createElement('div'); bar.className='rate-bar'; bar.style.width = (100*e.rate/0.16)+'%';
      track.append(bar); row.append(text,track); chart.append(row);
    }
    panel.innerHTML = [
      '<style>#panelArea:has(.rate-law-lesson){max-height:none;overflow:visible}.rate-law-lesson p{margin:10px 0;line-height:1.6}' +
      '.rate-law-lesson label{display:block;margin:10px 0}.rate-law-lesson input,.rate-law-lesson select,.rate-law-lesson button{max-width:100%;padding:8px;font:inherit}' +
      '.rate-law-lesson a{color:#93c5fd;text-decoration:underline}.rate-law-lesson button{background:#334155;color:#f1f5f9;border:1px solid #94a3b8;border-radius:6px;cursor:pointer}</style>',
      '<div class="rate-law-lesson"><h3>从初始速率推断速率方程</h3>',
      '<p>在相同条件下比较实验，设 v = k[A]ᵐ[B]ⁿ。先比较只改变一种浓度的实验。</p>',
      '<form id="rate-law-form">',
      '<label>A 的级数 m <select id="rate-m"><option value="">请选择</option><option>0</option><option>1</option><option>2</option><option>3</option></select></label>',
      '<label>B 的级数 n <select id="rate-n"><option value="">请选择</option><option>0</option><option>1</option><option>2</option><option>3</option></select></label>',
      '<label>速率常数 k <input id="rate-k" type="text" inputmode="decimal" autocomplete="off" size="6"></label>',
      '<label>k 的单位 <select id="rate-unit"><option value="">请选择</option><option value="s-1">s⁻¹</option><option value="L-mol-1-s-1">L·mol⁻¹·s⁻¹</option><option value="L2-mol-2-s-1">L²·mol⁻²·s⁻¹</option></select></label>',
      '<p>若 [A] = 0.3 mol/L、[B] = 0.1 mol/L，按该模型预测速率。</p>',
      '<label>预测速率 / mol·L⁻¹·s⁻¹ <input id="rate-prediction" type="text" inputmode="decimal" autocomplete="off" size="6"></label>',
      '<button type="submit">检查速率方程</button><p id="rate-feedback" role="status" aria-live="polite" tabindex="-1"></p>',
      '</form><p>这些数据只支持所列候选级数中的模型。预测仍需实验核验，温度或机理变化时参数可能改变。</p>',
      '<details id="integrated-laws"><summary>查看单反应物的积分速率规律</summary>',
      '<p>以下设 [A]₀ = 1 mol/L，分别使用各级数的 k = 0.1（单位随级数改变）。</p>',
      '<label>反应级数 <select id="integrated-order"><option value="0">零级</option><option value="1">一级</option><option value="2">二级</option></select></label>',
      '<svg id="integrated-plot" viewBox="0 0 320 180" role="img" aria-label="浓度随时间变化图" style="width:100%;max-width:420px"></svg>',
      '<label>时间 / s <input id="integrated-time" type="range" min="0" max="10" step="1" value="5"></label>',
      '<p id="integrated-reading" role="status"></p><p>此处的速率定义为 −d[A]/dt。零级式仅适用至反应物耗尽。</p>',
      '<p><a href="https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws">OpenStax 12.4 积分速率规律</a></p></details></div>'
    ].join('');
    const find = id => panel.querySelector('#'+id), form = find('rate-law-form'), feedback = find('rate-feedback');
    const order=find('integrated-order'), time=find('integrated-time'), plot=find('integrated-plot'), reading=find('integrated-reading');
    function updateIntegrated() {
      const n=Number(order.value), t=Number(time.value), value=model.integrated(n,t);
      const x = v => 42+25*v, y = v => 142-110*v;
      const points=Array.from({length:101},(_,i)=>x(i/10)+','+y(model.integrated(n,i/10))).join(' ');
      plot.innerHTML='<path d="M42 22 V142 H292" stroke="#94a3b8" fill="none"/>' +
        '<text x="3" y="16" fill="currentColor" font-size="12">[A] mol/L</text>' +
        '<text x="30" y="146" fill="currentColor" font-size="11">0</text>' +
        '<text x="30" y="36" fill="currentColor" font-size="11">1</text>' +
        '<text x="270" y="158" fill="currentColor" font-size="11">10</text>' +
        '<text x="136" y="176" fill="currentColor" font-size="12">时间 / s</text>' +
        '<polyline points="'+points+'" stroke="#60a5fa" stroke-width="2" fill="none"/>' +
        '<circle cx="'+x(t)+'" cy="'+y(value)+'" r="4" fill="#fbbf24"/>';
      const formula=['[A]ₜ = [A]₀ − kt','[A]ₜ = [A]₀e⁻ᵏᵗ','1/[A]ₜ = 1/[A]₀ + kt'];
      const units=['mol·L⁻¹·s⁻¹','s⁻¹','L·mol⁻¹·s⁻¹'];
      const half=['5','约 6.93','10'];
      reading.textContent=formula[n]+'，k = 0.1 '+units[n]+'。t = '+t+' s 时 [A] = '+value.toFixed(3)+' mol/L；半衰期 '+half[n]+' s。';
    }
    order.addEventListener('change',updateIntegrated);
    time.addEventListener('input',updateIntegrated);
    updateIntegrated();
    form.addEventListener('input',()=>{feedback.textContent='';});
    form.addEventListener('change',()=>{feedback.textContent='';});
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const m=find('rate-m').value, n=find('rate-n').value;
      const result = m === '' || n === '' ? 'orders' :
        model.check(Number(m),Number(n),find('rate-k').value,find('rate-unit').value,find('rate-prediction').value);
      const messages = {
        orders:'比较实验 1 与 2、1 与 3，分别核对浓度和速率的倍数。',
        constant:'用实验数据代入 v = k[A]ᵐ[B]ⁿ 重新计算 k。',
        units:'总级数为 m + n。用速率单位除以浓度的相应次方。',
        prediction:'将新浓度代入已得到的速率方程。',
        correct:'正确。m = 2，n = 1，k = 20 L²·mol⁻²·s⁻¹。预测速率为 0.18 mol/(L·s)，仍需实验核验。'
      };
      feedback.textContent = messages[result]; feedback.focus();
    });
  }
  window.RateLawLesson = {mount};
})();
