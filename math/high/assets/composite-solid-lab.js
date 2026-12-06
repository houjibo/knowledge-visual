(function (root) {
  'use strict';
  root.KVCompositeSolidLab = Object.freeze({create});
  function create({host, getSnapshot, onReveal, onHighlight}) {
    const M = root.KVSolidGeometry, $ = id => host.querySelector('#composite-' + id);
    const empty = () => Object.fromEntries(Object.keys(M.compositeSurfaces).map(key => [key, false]));
    let answers = empty(), reference = false, feedback = '', parts = null, passed = false, highlight = 'all';
    const choices = {
      structure: [['cylinder-cone', '直圆柱身＋直圆锥顶'], ['cylinder', '只有直圆柱'], ['cylinder-sphere', '直圆柱身＋半球顶']],
      radius: [['shared', '两个部件共用接合圆半径r'], ['independent', '柱与锥可取不同的接合半径']],
      volumeMethod: [['nonoverlap', '非重叠的柱体积＋锥体积'], ['total-cylinder', '按总高算一个圆柱'], ['difference', '柱体积−锥体积']],
      dimensions: [['inner', '给定内半径与两段内高'], ['outer', '未知壁厚的外尺寸']],
      volumeUnit: [['mL', 'mL（与cm³同数）'], ['cm2', 'cm²']],
      areaUnit: [['cm2', 'cm²'], ['cm3', 'cm³']],
      assumption: [['thin-wall', '薄壁理想几何，忽略接缝和损耗'], ['exact', '真实储仓的精确材料采购量']]
    };
    function reset() { answers = empty(); reference = false; feedback = ''; parts = null; passed = false; highlight = 'all'; }
    function invalidate() {
      reference = false; passed = false; parts = null;
      feedback = '尺寸已变化，保留填值与选面供比较，请重新计算并核对。';
      host.querySelectorAll('[data-composite-answer]').forEach(e => e.removeAttribute('aria-invalid'));
    }
    function field(key, label) {
      return '<label for="composite-answer-' + key + '">' + label + (choices[key] ?
        '<select id="composite-answer-' + key + '" data-composite-answer="' + key + '" aria-describedby="composite-rule composite-feedback"><option value="">请选择</option>' + choices[key].map(([v, text]) => '<option value="' + v + '">' + text + '</option>').join('') + '</select>' :
        '<input type="text" inputmode="decimal" maxlength="32" id="composite-answer-' + key + '" data-composite-answer="' + key + '" aria-describedby="composite-rule composite-feedback">') + '</label>';
    }
    function mount() {
      host.innerHTML = '<section class="frustum-task" id="composite-task" aria-labelledby="composite-title">' +
        '<h2 id="composite-title">组合储仓：哪些面真正外露？</h2>' +
        '<p class="solid-note">自编理想储仓，柱身上接圆锥顶；图上一长度单位＝10cm，给定内尺寸，共用半径r，两段只在接合边界相遇。<a href="#panel">返回尺寸与视图</a></p>' +
        '<p class="solid-note" id="composite-dimensions"></p><div id="composite-section"></div>' +
        '<label class="solid-note" for="composite-highlight">观察部件 <select id="composite-highlight"><option value="all">全部</option>' + Object.entries(M.compositeSurfaces).map(([key, label]) => '<option value="' + key + '">' + label + '</option>').join('') + '</select></label>' +
        '<p class="solid-note" id="composite-observation"></p><fieldset class="composite-surfaces"><legend>选择真正外露的表面（可多选）</legend>' + Object.entries(M.compositeSurfaces).map(([key,label]) => '<label for="composite-answer-' + key + '"><input type="checkbox" id="composite-answer-' + key + '" data-composite-answer="' + key + '" aria-describedby="composite-rule composite-feedback">' + label + '</label>').join('') + '</fieldset>' +
        '<div class="frustum-fields">' + Object.entries(M.compositeFields).map(([key,label]) => field(key,label)).join('') + '</div>' +
        '<p class="solid-note" id="composite-rule">用计算器先算后填正十进制数，mL和cm²数值误差均≤0.001。容量按长度比例的三次方、面积按二次方换算。薄壁面积忽略壁厚、接缝、损耗，不是实际采购量；此处也不估真实储仓的安全装载量。</p>' +
        '<div class="toggle-row"><button type="button" class="toggle-btn" id="composite-check">核对我的结构与计算</button><button type="button" class="toggle-btn" id="composite-reveal">查看参考计算</button></div>' +
        '<p class="solid-note" id="composite-feedback" role="status" tabindex="-1"></p><ol class="solid-note" id="composite-reference" hidden></ol></section>';
      $('highlight').value = highlight;
      $('highlight').addEventListener('change', e => { highlight = e.target.value; render(); onHighlight(); });
      for (const input of host.querySelectorAll('[data-composite-answer]')) {
        const key = input.dataset.compositeAnswer;
        if (input.type === 'checkbox') input.checked = answers[key] === true; else input.value = answers[key] || '';
        if (parts) input.setAttribute('aria-invalid', String(!parts[key]));
        input.addEventListener('input', () => {
          answers[key] = input.type === 'checkbox' ? input.checked : input.value;
          parts = null; passed = false; feedback = '';
          host.querySelectorAll('[data-composite-answer]').forEach(e => e.removeAttribute('aria-invalid'));
          render();
        });
      }
      $('reveal').addEventListener('click', () => { reference = true; passed = false; feedback = '已显示当前参考；本任务不记录主题完成，有限计算相符不代表一般建模已掌握。'; onReveal(); });
      $('check').addEventListener('click', () => {
        const result = M.checkComposite(getSnapshot().params, answers); passed = false;
        if (!result.valid) { feedback = result.message; render(); const input = $('answer-' + result.invalid[0]); input.setAttribute('aria-invalid','true'); input.focus(); return; }
        reference = true; parts = result.parts; passed = result.passed;
        feedback = Object.entries(parts).map(([key,value]) => (M.compositeFields[key] || M.compositeSurfaces[key]) + '：' + (value ? '相符' : '请核对')).join('；') + '。' +
          (!parts.joint ? 'D为内部接合参考，不另算两张外露圆盘。' : '') +
          (!parts.radius ? '两部件须共用同一接合半径。' : '') +
          (!parts.volumeMethod ? '柱身高与锥顶高分开使用，两个区域无体积重叠。' : '') +
          (passed ? '本次结构、选面、数值与单位相符，请再说明接合与叠加理由。' : '可结合参考重新核算。');
        host.querySelectorAll('[data-composite-answer]').forEach(e => e.setAttribute('aria-invalid', String(!parts[e.dataset.compositeAnswer])));
        onReveal(); $('feedback').focus();
      });
      render();
    }
    function render() {
      if (!$('task')) return;
      const state = getSnapshot(), f = state.composite; if (!f) return;
      const fmt = n => Number(n.toFixed(3)), scale = Math.min(180/(2*f.r),150/f.totalHeight),cx = 145,base = 210,joint = base-f.hc*scale,top = base-f.totalHeight*scale,left = cx-f.r*scale,right = cx+f.r*scale;
      $('dimensions').textContent = '共同内半径 ' + fmt(f.r*10) + 'cm，柱身内高 ' + fmt(f.hc*10) + 'cm，锥顶内高 ' + fmt(f.hk*10) + 'cm，总内高 ' + fmt(f.totalHeight*10) + 'cm。';
      const stroke = key => highlight === key ? '#fbbf24' : '#94a3b8';
      $('section').innerHTML = '<svg viewBox="0 0 340 260" role="img" aria-label="同尺度柱锥组合剖面，A柱侧、B锥侧、C下底、D内部接合参考">' +
        '<rect id="composite-section-body-fill" x="'+left+'" y="'+joint+'" width="'+2*f.r*scale+'" height="'+f.hc*scale+'" fill="#4ade8022"/>' +
        '<polygon id="composite-section-roof-fill" points="'+left+','+joint+' '+right+','+joint+' '+cx+','+top+'" fill="#fbbf2422"/>' +
        '<path id="composite-section-body" d="M'+left+' '+base+'V'+joint+' M'+right+' '+joint+'V'+base+'" fill="none" stroke="'+stroke('body')+'" stroke-width="2"/>' +
        '<path id="composite-section-roof" d="M'+left+' '+joint+'L'+cx+' '+top+'L'+right+' '+joint+'" fill="none" stroke="'+stroke('roof')+'" stroke-width="2"/>' +
        '<path id="composite-section-bottom" d="M'+left+' '+base+'H'+right+'" stroke="'+stroke('bottom')+'" stroke-width="3"/>' +
        '<path id="composite-section-joint" d="M'+left+' '+joint+'H'+right+'" stroke="'+stroke('joint')+'" stroke-dasharray="5 4" stroke-width="3"/>' +
        '<g fill="#e2e8f0" font-size="15"><text x="8" y="'+((joint+base)/2)+'">A</text><text x="'+(right+6)+'" y="'+((joint+top)/2)+'">B</text><text x="'+cx+'" y="235" text-anchor="middle">C 下底</text><text x="'+(right+6)+'" y="'+(joint+5)+'">D 接合</text><text x="28" y="253">各方向同尺度；标号指表面/接合位置</text></g></svg>';
      $('observation').textContent = highlight === 'joint' ? 'D是内部接合参考：实体用虚线环提示，网格没有接合圆盘，展开也不多加一个圆。' : '观察标号再选面。分件展开不等于连续折叠；俯视小点为锥顶投影。';
      const list = $('reference'); list.replaceChildren(); list.hidden = !reference;
      if (reference) for (const text of [
        '结构为同半径柱身＋锥顶。A柱侧、B锥侧、C下底外露；D仅为内部接合边界。',
        '柱体积≈'+f.bodyVolume.toFixed(6)+'，锥体积≈'+f.roofVolume.toFixed(6)+'；相加V≈'+state.volume.toFixed(6)+'立方单位，总高不能代替分段高。',
        'V乘10³，组合容量≈'+f.capacityML.toFixed(3)+'cm³，即同数mL。',
        'A≈'+f.bodyArea.toFixed(6)+'、B≈'+f.roofArea.toFixed(6)+'、C≈'+f.bottomArea.toFixed(6)+'平方单位；不加D的两个接合圆。',
        '外露面积乘10²≈'+f.areaCM2.toFixed(3)+'cm²，仅为薄壁理想几何估计。'
      ]) { const item = document.createElement('li'); item.textContent = text; list.append(item); }
      $('feedback').textContent = feedback; $('feedback').classList.toggle('frustum-correct',passed);
    }
    return Object.freeze({mount,render,reset,invalidate,get reference(){return reference;},get highlight(){return highlight;}});
  }
})(window);
