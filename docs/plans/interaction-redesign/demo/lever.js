(function () {
  'use strict';
  const model = window.LeverModel;
  if (!model) return;
  const get = id => document.getElementById(id);
  const panel = get('panel');
  const scene = get('scene');
  const slots = [1, 2, 3, 4, 5];
  const pivot = { x: 360, y: 224 };
  const pitch = 57;
  const xAt = (side, hole) => pivot.x + (side === 'left' ? -1 : 1) * pitch * hole;
  const icon = name => '<svg aria-hidden="true" class="icon"><use href="#' + name + '"/></svg>';
  const setHidden = (el, hidden) => el.toggleAttribute('hidden', hidden);
  const decimal = tenths => (tenths / 10).toFixed(1);
  const newRun = () => ({
    stage: 'predict', values: model.start(), prediction: null,
    position: null, reason: '', verdict: '', attempts: 0, first: null, last: null
  });
  let run = newRun();
  let sandbox = model.playground();
  const collection = new Set();
  let free = false;
  let drag = null;
  const values = () => free ? sandbox : run.values;
  const unlocked = side => free || (run.stage === 'balance' && side === 'left');
  const shown = () => free || run.stage === 'balance' || Boolean(run.verdict);
  const reasonNames = { distance: '两边离支点一样远', moments: '两边的力 × 力臂相等', force: '两边一样重' };
  const mini = angle => `<svg viewBox="0 0 76 48" aria-hidden="true">
    <path d="m38 25-9 15h18Z" fill="#f7b447" stroke="#aa6925" stroke-width="1.7" stroke-linejoin="round"/>
    <g transform="rotate(${angle} 38 25)">
      <path d="M9 25H67" stroke="#29475c" stroke-width="5" stroke-linecap="round"/>
      <rect x="10" y="10" width="14" height="14" rx="4" fill="#50d0b5" stroke="#116b60" stroke-width="1.6"/>
      <circle cx="59" cy="16.5" r="7.5" fill="#ff9564" stroke="#b84b30" stroke-width="1.6"/>
    </g><circle cx="38" cy="25" r="3.5" fill="#ffdc82" stroke="#29475c" stroke-width="1.5"/>
  </svg>`;
  get('slots').innerHTML = ['left', 'right'].map(side => slots.map(i =>
    `<g data-side="${side}" data-hole="${i}" transform="translate(${xAt(side, i)} 224)">
       <rect class="hole" x="-26" y="-17" width="52" height="34" fill="transparent" rx="7"/>
       <text y="9">${i}</text>
     </g>`).join('')).join('');

  function draw() {
    const v = values(), m = model.measure(v);
    const revealed = shown();
    const angle = revealed ? Math.sign(m.R - m.L) * 7 : 0;
    get('moving').style.transformOrigin = `${pivot.x}px ${pivot.y}px`;
    get('moving').style.transform = 'rotate(' + angle + 'deg)';
    for (const side of ['left', 'right']) {
      const piece = get(side);
      piece.setAttribute('transform', `translate(${xAt(side, v[side])} 224)`);
      piece.querySelector('.sprite').style.transform = 'rotate(' + -angle + 'deg)';
      piece.classList.toggle('active-piece', unlocked(side));
    }
    for (const slot of get('slots').children) {
      const {side, hole} = slot.dataset;
      slot.classList.toggle('active-slot', unlocked(side));
      slot.firstElementChild.setAttribute('fill', Number(hole) === v[side]
        ? (side === 'left' ? '#00675c' : '#ac4420') : 'transparent');
    }
    get('forceL').textContent = v.forceL + ' N';
    get('forceR').textContent = v.forceR + ' N';
    get('leftReading').textContent = `左 ${v.forceL} N · ${v.left} 格`;
    get('rightReading').textContent = `右 ${v.forceR} N · ${v.right} 格`;
    const status = revealed ? m.label : '未松手';
    get('indicator').textContent = status;
    get('indicator').dataset.side = revealed ? m.direction : '';
    get('sceneDesc').textContent = `左边小猫 ${v.forceL} 牛，第 ${v.left} 格。右边小熊 ${v.forceR} 牛，第 ${v.right} 格。${status}。`;
    scene.classList.toggle('happy-scene', revealed && m.direction === 'even');
    setHidden(get('sparkles'), !revealed || m.direction !== 'even');
    setHidden(get('moveHint'), !free && run.stage !== 'balance');
    get('moveHint').textContent = free ? '两边都能拖动' : '左右拖动小猫';
    get('why').hidden = !revealed;
    if (!revealed) get('why').open = false;
    for (const [side, tag, force, hole, moment] of [
      ['Left','左',v.forceL,v.left,m.L], ['Right','右',v.forceR,v.right,m.R]
    ]) {
      get('math' + side).textContent = revealed
        ? `${tag}　${force} N × ${decimal(hole)} m = ${decimal(moment)} N·m` : '';
      get('bar' + side).style.width = (revealed ? moment / Math.max(m.L, m.R) * 100 : 0) + '%';
    }
  }

  function pads() {
    return `<div class="pads" role="group" aria-label="小猫的位置，距支点格数">
      ${slots.map(i => `<button data-position="${i}" aria-label="第 ${i} 格" aria-pressed="false">${i}</button>`).join('')}
    </div>`;
  }
  function adjust(field, name) {
    return `<div class="num"><span>${name}</span>
      <button data-field="${field}" data-step="-1" aria-label="减少${name}">−</button>
      <b id="val-${field}"></b>
      <button data-field="${field}" data-step="1" aria-label="增加${name}">＋</button></div>`;
  }
  function announce() {
    get('announcement').textContent = get('sceneDesc').textContent + (get('response')?.textContent || '') + (free ? '已收集 ' + collection.size + ' 种。' : '');
  }
  function refresh() {
    draw();
    const v = values(), m = model.measure(v);
    for (const el of panel.querySelectorAll('[data-field]')) {
      const key = el.dataset.field;
      const max = key.startsWith('force') ? 8 : 5;
      const next = v[key] + Number(el.dataset.step);
      el.setAttribute('aria-disabled', String(next < 1 || next > max));
      get('val-' + key).textContent = v[key] + (max === 8 ? ' N' : ' 格');
    }
    for (const btn of panel.querySelectorAll('[data-position]')) {
      const chosen = run.stage === 'balance' ? v.left : run.position;
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.position) === chosen));
    }
    if (free) {
      const balanced = m.direction === 'even';
      const key = [v.left, v.forceL, v.right, v.forceR].join('/');
      const collected = collection.has(key);
      if (balanced && !drag && collection.size < 3) collection.add(key);
      const earned = collection.size;
      get('prizes').innerHTML = [1, 2, 3].map(i =>
        `<svg viewBox="0 0 26 26" aria-hidden="true"><path fill="${earned >= i ? '#ffca52' : '#edf2f1'}" stroke="${earned >= i ? '#aa6710' : '#879da1'}" stroke-width="1.6" stroke-linejoin="round" d="m13 2 3.5 7 7.5 1-5.6 5.5 1.5 8-6.9-4-6.9 4 1.5-8L2 10l7.5-1Z"/></svg>`
      ).join('') + `<span class="sr">已收集 ${earned} 种</span>`;
      get('response').className = 'feedback' + (balanced ? ' good' : '');
      get('response').textContent = m.direction === 'even' ? '平衡啦！换个重量再试。' :
        m.direction === 'left' ? '左端下沉。把小猫往中间挪试试。' : '右端下沉。把小熊往中间挪试试。';
      if (balanced) get('response').textContent = collected ? '这组已收过，换个组合试试。' :
        drag ? '松开就能收集！' : '第 ' + earned + ' 颗星！换个组合试试。';
      if (balanced && earned === 3) get('response').textContent = '集齐三颗星！还可以继续试。';
      if (m.direction !== 'even' && v[m.direction] === 1) {
        get('response').textContent = m.label + '。试试减轻这一边。';
      }
    } else if (run.stage === 'balance') {
      const even = m.direction === 'even';
      get('next').disabled = !even;
      get('response').className = 'feedback ' + (even ? 'good' : '');
      get('response').textContent = even ? '调平啦！小猫轻，坐得更远。' :
        m.direction === 'left' ? '小猫这边低，试着靠近支点。' : '小熊这边低，让小猫离支点远一点。';
    } else if (run.stage === 'transfer') {
      for (const btn of panel.querySelectorAll('[data-reason]')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.reason === run.reason));
      }
      get('verify').disabled = !run.position || !run.reason || !!run.verdict;
      get('response').hidden = !run.verdict;
      get('response').textContent = ({
        left: '小猫这边低。往支点靠近一点，再松手。', right: '小猫这边高。再往外挪一点。',
        reason: '位置对了！两边重量、距离都不同，什么相等？'
      })[run.verdict] || '';
    }
  }

  function render(focus = true) {
    const stage = run.stage;
    get('guided').setAttribute('aria-pressed', String(!free));
    get('free').setAttribute('aria-pressed', String(free));
    get('resetLabel').textContent = free ? '重置实验' : '重新闯关';
    get('steps').hidden = free;
    const index = ['predict','balance','transfer','complete'].indexOf(stage);
    Array.from(get('steps').children).forEach((li, i) => {
      if (i === index) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.classList.toggle('done', i < index);
    });
    if (free) {
      panel.innerHTML = `<div class="goal"><h2>收集 3 种平衡</h2><span id="prizes"></span></div>
        ${adjust('left','小猫位置')}${adjust('forceL','小猫重量')}
        ${adjust('right','小熊位置')}${adjust('forceR','小熊重量')}
        <p class="feedback" id="response"></p>`;
    } else if (stage === 'predict') {
      panel.innerHTML = `<h2>松手后，哪边会下沉？</h2>
        <p class="sub">选一幅图，看看会发生什么。</p>
        <div class="choices">${['left','even','right'].map((key, i) =>
          `<button class="choice" data-prediction="${key}">${mini((i-1)*16)}${model.directions[key]}${icon('chevron')}</button>`).join('')}</div>`;
    } else if (stage === 'balance') {
      const hit = run.prediction === 'left';
      panel.innerHTML = `<h2>把小猫挪到平衡点</h2>
        <p class="sub">${hit ? '猜对了！' : '你猜' + model.directions[run.prediction] + '。'}左端先沉，小猫离支点更远。</p>
        <div class="spread"><span>小猫坐第几格？</span><span>从支点数起</span></div>
        ${pads()}<p id="response" class="feedback"></p>
        <button id="next" class="primary" disabled>换一题 ${icon('chevron')}</button>`;
    } else if (stage === 'transfer') {
      panel.innerHTML = `<h2>这次小猫更重了</h2>
        <p class="sub">小熊坐第 3 格。小猫坐哪格能平衡？</p>${pads()}
        <div class="reason" role="group" aria-label="判断依据"><b>你是怎么判断的？</b>
        ${Object.entries(reasonNames).map(([key,label]) => `<button aria-pressed="false" data-reason="${key}">${label}</button>`).join('')}</div>
        <p id="response" class="feedback retry" hidden></p><button id="verify" class="primary" disabled>松手验证</button>`;
    } else {
      panel.innerHTML = `<h2>挑战成功！</h2>
        <p class="feedback good">让重的一边靠近支点。两边的力 × 力臂相等，就能平衡。</p>
        <div class="summary"><p>初猜　${model.directions[run.prediction]} · 实际左端下沉</p>
        <p>调平　4 N 在第 3 格</p>
        <p>换题　6 N 在第 2 格 · ${run.attempts === 1 ? '一次答对' : '第 ' + run.attempts + ' 次答对'}</p>
        ${run.attempts > 1 ? `<p>首答　第 ${run.first.position} 格 · ${reasonNames[run.first.reason]}</p>` : ''}</div>
        <button id="playMore" class="primary">自由玩 ${icon('playIcon')}</button>`;
    }
    refresh();
    const title = panel.querySelector('h2');
    title.tabIndex = -1;
    if (focus) {
      title.focus({preventScroll:true});
      if (innerWidth <= 780 && !free && stage === 'transfer') {
        get('verify').scrollIntoView({block:'nearest'});
      } else if (innerWidth <= 780 && innerHeight < 740 && !free && stage === 'balance') {
        document.querySelector('.bench').scrollIntoView({block:'start'});
      } else if (title.getBoundingClientRect().top < 0 || title.getBoundingClientRect().bottom > innerHeight) {
        title.scrollIntoView({block:'center'});
      }
      announce();
    }
  }

  function move(side, position) {
    if (!unlocked(side) || !slots.includes(position)) return;
    values()[side] = position;
    refresh();
  }
  function updateVerdict() {
    const last = run.last;
    run.verdict = last && last.position === run.position && last.reason === run.reason ? last.verdict : '';
  }
  function selectPosition(i) {
    if (run.stage === 'balance') move('left', i);
    else if (run.stage === 'transfer') {
      run.position = i;
      run.values.left = i;
      updateVerdict();
      refresh();
    }
    announce();
  }
  function setMode(toFree) {
    if (free === toFree) return;
    free = toFree;
    get('why').open = false;
    render();
  }

  panel.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    const { prediction, field, step, position, reason } = button.dataset;
    if (prediction) {
      run.prediction = prediction;
      run.stage = 'balance';
      render();
    } else if (field) {
      sandbox[field] += Number(step);
      refresh();
      announce();
    } else if (position) selectPosition(Number(position));
    else if (reason) {
      run.reason = reason;
      updateVerdict();
      refresh();
    } else if (button.id === 'next' && model.measure(run.values).direction === 'even') {
      run.stage = 'transfer';
      run.values = model.transfer();
      render();
    } else if (button.id === 'verify') {
      run.verdict = model.grade(run.position, run.reason);
      run.attempts++;
      run.last = { position: run.position, reason: run.reason, verdict: run.verdict };
      if (!run.first) run.first = run.last;
      if (run.verdict === 'correct') {
        run.stage = 'complete';
        render();
      } else {
        refresh();
        panel.querySelector(run.verdict === 'reason' ? '[data-reason][aria-pressed=true]' : '[data-position][aria-pressed=true]').focus({preventScroll:true});
        get('response').scrollIntoView({block:'nearest'});
        announce();
      }
    } else if (button.id === 'playMore') setMode(true);
  });
  panel.addEventListener('keydown', e => {
    if (!e.target.dataset.position || !['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const current = Number(e.target.dataset.position);
    const i = e.key === 'Home' ? 1 : e.key === 'End' ? 5 :
      Math.max(1, Math.min(5, current + (e.key === 'ArrowRight' ? 1 : -1)));
    panel.querySelector('[data-position="' + i + '"]').focus();
    selectPosition(i);
  });

  function dragTo(event) {
    const { x } = new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse());
    const distance = (x - pivot.x) * (drag.side === 'left' ? -1 : 1);
    move(drag.side, Math.max(1, Math.min(5, Math.round(distance / pitch))));
  }
  scene.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    const hit = e.target.closest('.active-piece, .active-slot');
    if (!hit) return;
    const side = hit.dataset.side || hit.id;
    drag = { id:e.pointerId, side, before:values()[side] };
    scene.setPointerCapture(e.pointerId);
    scene.classList.add('dragging');
    if (hit.dataset.hole) move(side, Number(hit.dataset.hole));
  });
  scene.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId && e.buttons) dragTo(e);
  });
  function finish(e) {
    if (drag?.id !== e.pointerId) return;
    if (e.type !== 'pointerup') move(drag.side, drag.before);
    drag = null;
    scene.classList.remove('dragging');
    refresh();
    announce();
  }
  for (const event of ['pointerup','lostpointercapture','pointercancel']) scene.addEventListener(event, finish);
  get('free').onclick = () => setMode(true);
  get('guided').onclick = () => setMode(false);
  get('restart').onclick = () => {
    if (free) { sandbox = model.playground(); collection.clear(); }
    else run = newRun();
    get('why').open = false;
    render(false);
    announce();
  };
  get('help').onclick = () => get('instructions').showModal();
  render(false);
  for (const id of ['free','guided','help']) get(id).disabled = false;
  get('fallback').hidden = true;
  get('lab').hidden = false;
})();
