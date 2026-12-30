(function () {
  'use strict';
  const $ = id => document.getElementById(id), Model = window.SearchCostModel;
  const methods = ['inspect', 'summarize', 'worstCounts', 'parseCount', 'gradePrediction'];
  function makeDisclosure(headingId, detailsId, summaryLabel) {
    const heading = $(headingId), section = heading && heading.closest('section');
    if (!section || section.parentElement?.tagName === 'DETAILS') return null;
    const details = document.createElement('details'), summary = document.createElement('summary');
    details.id = detailsId;
    details.className = 'panel search-cost-disclosure';
    summary.textContent = summaryLabel;
    section.classList.remove('panel');
    section.replaceWith(details);
    details.append(summary, section);
    return details;
  }
  function makeTextDisclosure(elementId, detailsId, summaryLabel) {
    const element = $(elementId);
    if (!element || element.parentElement?.tagName === 'DETAILS') return null;
    const details = document.createElement('details'), summary = document.createElement('summary');
    details.id = detailsId;
    details.className = 'search-cost-disclosure';
    summary.textContent = summaryLabel;
    element.replaceWith(details);
    details.append(summary, element);
    return details;
  }
  if (!Model || !methods.every(name => typeof Model[name] === 'function')) {
    $('config-status').textContent = '查找成本模型不可用，暂不能核验；算法说明与原有导航仍可阅读。';
    const saved = readSaved();
    $('progress-status').textContent = saved && saved['search-cost'] === true
      ? '本机已记录完成本页有限练习；模型不可用，本轮尚不能核验。'
      : saved === null ? '本机记录暂不可读取；模型不可用，本轮尚不能核验。'
        : '当前模型不可用，本轮未核验；不会因此写入或删除本机记录。';
    return;
  }
  makeDisclosure('rules-title', 'search-cost-rules-disclosure', '算法与计数约定 · 随时可查');
  const analysisDisclosure = makeDisclosure('analysis-title', 'search-cost-analysis-disclosure', '3 · 对比同规模的最好与最坏');
  const growthDisclosure = makeDisclosure('growth-title', 'search-cost-growth-disclosure', '4 · 比较规模变大后的检查次数');
  const practiceRule = $('practice-title')?.closest('section')?.querySelector('p');
  if (practiceRule) {
    practiceRule.id = 'search-cost-practice-conditions';
    makeTextDisclosure('search-cost-practice-conditions', 'search-cost-practice-rule-disclosure', '本机练习的完成条件');
  }
  document.querySelectorAll('[data-cost-control]').forEach(control => { control.disabled = false; });
  let run, summary, cursor = 0, draft = false, prediction = null, analysisCorrect = false;
  let practiceComplete = false, saveFailed = false;
  const history = [], analysisIds = ['linear-best', 'linear-worst', 'binary-best', 'binary-worst'];
  const names = {linear: '顺序', binary: '二分', tie: '两侧相同'};
  function announce(id, message, kind = '') { $(id).textContent = message; $(id).className = 'status-box' + (kind ? ' ' + kind : ''); }
  function readSaved() {
    try { return window.SubjectProgress && typeof window.SubjectProgress.read === 'function' ? window.SubjectProgress.read('computer', 'uni') : null; }
    catch (_) { return null; }
  }
  function renderProgress() {
    const saved = readSaved(), done = saved !== null && saved['search-cost'] === true;
    $('progress-status').textContent = done ? '本机已记录完成本页有限练习；重练不会删除原记录。' : practiceComplete
      ? '本页有限练习已完成，但本机记录尚未保存；可重试保存。'
      : saved === null ? '本机进度暂不可用；仍可继续完成本页练习。' : '尚未完成两个不同规模及成功/缺失的有限练习，本机未记录。';
    $('retry-save').hidden = done || !practiceComplete;
    if (practiceComplete && !done && saveFailed) $('progress-status').textContent = '有限练习已完成，但本机保存失败；可重试，不影响继续操作。';
    $('practice-history').replaceChildren(...history.map(row => {
      const li = document.createElement('li');
      li.textContent = `n=${row.size}，目标${row.target}（${row.present ? '成功' : '缺失'}）：预测、完整轨迹与全部目标情形成本已核对。`;
      return li;
    }));
  }
  function saveCompletion() {
    if (!practiceComplete) return;
    try { saveFailed = !(window.SubjectProgress && typeof window.SubjectProgress.markComplete === 'function' && window.SubjectProgress.markComplete('computer', 'uni', 'search-cost') === true); }
    catch (_) { saveFailed = true; }
    renderProgress();
  }
  function recordAttempt() {
    if (draft || !run || run.size < 4 || !prediction?.allCorrect || !analysisCorrect || summary.kind !== 'all' || cursor < Math.max(run.linear.visits, run.binary.visits)) return;
    if (!history.some(row => row.size === run.size && row.target === run.target)) history.push({size: run.size, target: run.target, present: run.present});
    const complete = new Set(history.map(row => row.size)).size >= 2 && history.some(row => row.present) && history.some(row => !row.present);
    if (complete && !practiceComplete) { practiceComplete = true; saveCompletion(); }
    else renderProgress();
  }
  const intervalText = interval => interval ? `第${interval.first}—${interval.last}项，共${interval.count}项` : '没有剩余候选';
  function svgElement(tag, attrs) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
    return element;
  }
  function renderAxis() {
    const svg = $('search-axis'); svg.replaceChildren();
    svg.toggleAttribute('hidden', draft || run.size === 0); $('axis-empty').hidden = draft || run.size !== 0;
    if (draft || !run.size) return;
    for (const [algorithm, y] of [['linear', 25], ['binary', 90]]) {
      const side = run[algorithm], count = Math.min(cursor, side.visits), row = count ? side.rows[count - 1] : null;
      const remaining = row ? row.after : {first: 1, last: run.size, count: run.size};
      svg.append(svgElement('rect', {x: 36, y, width: 828, height: 24, fill: '#d6deec', stroke: '#78879e'}));
      if (remaining) svg.append(svgElement('rect', {x: 36 + (remaining.first - 1) * 828 / run.size, y, width: remaining.count * 828 / run.size, height: 24, fill: '#356ac3', stroke: '#163a78', 'stroke-dasharray': '5 3'}));
      if (row) svg.append(svgElement('circle', {cx: 36 + (row.position - .5) * 828 / run.size, cy: y + 12, r: 9, fill: '#9b2d8e', stroke: '#fff', 'stroke-width': 2}));
    }
  }
  function renderTrace() {
    const steps = Math.max(run.linear.visits, run.binary.visits);
    $('step').disabled = draft || !prediction || cursor >= steps;
    $('restart-trace').disabled = draft || !prediction || cursor === 0;
    for (const algorithm of ['linear', 'binary']) {
      const side = run[algorithm], shown = side.rows.slice(0, draft ? 0 : cursor), count = shown.length, last = shown.at(-1);
      const list = $(algorithm + '-trace');
      list.replaceChildren(...shown.map(row => {
        const li = document.createElement('li'), relation = row.relation === 'equal' ? '等于' : row.relation === 'less' ? '小于' : '大于';
        li.textContent = `第${row.visit}次：检查第${row.position}项，值${row.value}；目标${relation}该值。本步前${intervalText(row.before)}；${row.relation === 'equal' ? '已找到，停止。' : row.after ? '下一步' + intervalText(row.after) + '。' : '候选为空，未找到，停止。'}`;
        return li;
      }));
      const finished = !draft && count === side.visits;
      $(algorithm + '-summary').textContent = draft ? '输入草稿已改变，请应用后重新预测。' : `已检查${count}次；` + (finished ? side.foundPosition === null ? '未找到，检查结束。' : `在第${side.foundPosition}项找到，已停止。` : '下一步' + intervalText(last ? last.after : {first: 1, last: run.size, count: run.size}) + '。');
    }
    if (draft) announce('trace-status', '输入已改变，旧轨迹已清除；请先应用输入。');
    else if (!run.size) announce('trace-status', '空序列没有数据项可检查，两侧成本均为0；不记为练习完成。');
    else if (!prediction) announce('trace-status', '先提交两侧预测，再开始单步核对。');
    else if (cursor < steps) announce('trace-status', `已执行${cursor}轮，两侧每轮最多各检查一项；已停止的一侧不再增加次数。`);
    else {
      announce('trace-status', `本次完成：顺序${run.linear.visits}次、二分${run.binary.visits}次；${run.fewer === 'tie' ? '两侧相同' : names[run.fewer] + '法较少'}。这是这一个目标的成本。`, 'success');
      announce('prediction-status', `预测${prediction.allCorrect ? '正确' : '未全对'}。实际顺序${run.linear.visits}、二分${run.binary.visits}；${prediction.allCorrect ? '再核同规模的最好/最坏情形。' : '可以改预测并从第一步重新核对。'}`, prediction.allCorrect ? 'success' : 'error');
    }
    renderAxis();
  }
  function resetAnalysis() {
    analysisCorrect = false;
    for (const id of analysisIds) $(id).value = '';
    $('case-reference').hidden = true; $('toggle-reference').setAttribute('aria-expanded', 'false');
    if (draft) { $('case-count').textContent = '输入草稿已改变，请应用后分析当前规模。'; return; }
    summary = Model.summarize(run.size, $('case-kind').value);
    const kindName = summary.kind === 'all' ? '全部' : summary.kind === 'found' ? '成功' : '缺失';
    $('case-count').textContent = `当前 n=${run.size}，${kindName}情形共有${summary.caseCount}个目标代表。偶数代表成功位置，奇数代表缺失间隙；不假定这些代表等概率。`;
    $('check-analysis').disabled = !summary.caseCount;
    announce('analysis-status', summary.caseCount ? '分别填写所选情形的最好与最坏检查次数。' : '空序列没有成功目标，本组没有最好/最坏见证，不能提交空答案。');
  }
  function renderReference() {
    const labels = [];
    for (const algorithm of ['linear', 'binary']) for (const extreme of ['best', 'worst']) {
      const value = summary.extremes[algorithm][extreme];
      labels.push(value ? `${names[algorithm]}${extreme === 'best' ? '最好' : '最坏'}${value.visits}次，见证目标${value.targets.slice(0, 8).join('、')}${value.targets.length > 8 ? '等（完整见下表）' : ''}` : `${names[algorithm]}：本组没有目标见证`);
    }
    $('witnesses').textContent = labels.join('；') + '。参考不会代填或提交答案。';
    $('case-rows').replaceChildren(...summary.cases.map(row => {
      const tr = document.createElement('tr');
      for (const text of [row.target, row.present ? '成功' : '缺失', row.linear, row.binary]) { const td = document.createElement('td'); td.textContent = text; tr.append(td); }
      return tr;
    }));
  }
  function renderGrowth() {
    const sizes = [...new Set([0, 1, 2, 3, 4, 7, 8, 15, 16, 31, 32, 63, 64, 127, 128, 255, 256, run.size])].sort((a, b) => a - b);
    $('growth-rows').replaceChildren(...sizes.map(size => {
      const counts = Model.worstCounts(size), tr = document.createElement('tr');
      if (size === run.size) tr.setAttribute('aria-current', 'true');
      for (const text of [size === run.size ? size + '（当前）' : size, counts.linear, counts.binary]) { const td = document.createElement('td'); td.textContent = text; tr.append(td); }
      return tr;
    }));
    const row = $('growth-rows').querySelector('[aria-current="true"]'), region = row.closest('.table-scroll');
    const box = region.getBoundingClientRect(), current = row.getBoundingClientRect();
    const visibleTop = box.top + row.closest('table').querySelector('thead').getBoundingClientRect().height;
    if (current.top < visibleTop) region.scrollTop -= visibleTop - current.top;
    else if (current.bottom > box.top + region.clientHeight) region.scrollTop += current.bottom - box.top - region.clientHeight;
  }
  function applyConfig(size, target) {
    try { run = Model.inspect(size, target); }
    catch (_) { announce('config-status', '输入无效：n须为0—256整数，目标须为1—2n+1整数。未应用草稿。', 'error'); return; }
    draft = false; cursor = 0; prediction = null;
    if (analysisDisclosure) analysisDisclosure.open = false;
    if (growthDisclosure) growthDisclosure.open = false;
    $('size').value = String(size); $('target').value = String(target); $('target').max = String(2 * size + 1);
    $('predict-linear').value = ''; $('predict-binary').value = '';
    for (const id of ['submit-prediction', 'case-kind', 'toggle-reference']) $(id).disabled = false;
    announce('config-status', `已应用 n=${size}、目标${target}。${size ? '数组依次为2、4、…、' + 2 * size + '；位置从1到' + size + '。' : '数组为空。'}旧答案与轨迹已清除。`);
    announce('prediction-status', '尚未提交本轮预测。');
    resetAnalysis(); renderTrace(); renderGrowth(); renderProgress();
  }
  function clearCurrentPrediction() {
    prediction = null; cursor = 0;
    announce('prediction-status', '预测草稿已改变，旧确认与轨迹已清除，请重新提交。'); renderTrace();
  }
  function inputDraft() {
    draft = true; prediction = null; cursor = 0; analysisCorrect = false;
    const size = Model.parseCount($('size').value);
    if (size === null) $('target').removeAttribute('max');
    else $('target').max = String(2 * size + 1);
    for (const id of ['submit-prediction', 'case-kind', 'check-analysis', 'toggle-reference']) $(id).disabled = true;
    $('case-reference').hidden = true; $('toggle-reference').setAttribute('aria-expanded', 'false');
    announce('config-status', '输入草稿已改变；请应用输入后重新作答。');
    announce('prediction-status', '旧预测已失效。'); announce('analysis-status', '旧情形分析已失效。');
    resetAnalysis(); renderTrace();
  }
  function integer(raw) { return /^(0|[1-9]\d*)$/.test(raw.trim()) ? Number(raw.trim()) : NaN; }
  $('config-form').addEventListener('submit', event => { event.preventDefault(); applyConfig(integer($('size').value), integer($('target').value)); });
  for (const id of ['size', 'target']) $(id).addEventListener('input', inputDraft);
  for (const [id, size, target] of [['case-middle', 7, 8], ['case-missing', 8, 17], ['case-front', 15, 2], ['case-large', 256, 513], ['case-empty', 0, 1]]) $(id).addEventListener('click', () => applyConfig(size, target));
  for (const id of ['predict-linear', 'predict-binary']) $(id).addEventListener('input', clearCurrentPrediction);
  $('prediction-form').addEventListener('submit', event => {
    event.preventDefault(); if (draft) return;
    const result = Model.gradePrediction(run.size, run.target, {linear: $('predict-linear').value, binary: $('predict-binary').value});
    if (!result.valid) { prediction = null; announce('prediction-status', '请分别填写0—256的非负整数；未填写、负数和小数不能作为预测。', 'error'); renderTrace(); return; }
    prediction = result; cursor = 0;
    announce('prediction-status', '两侧预测已提交。请单步核对实际检查，结束后对照预测。'); renderTrace();
  });
  $('step').addEventListener('click', () => {
    const steps = Math.max(run.linear.visits, run.binary.visits);
    if (draft || !prediction || cursor >= steps) return;
    cursor++; renderTrace();
    if (run.size > 0 && cursor >= steps && analysisDisclosure) analysisDisclosure.open = true;
    recordAttempt();
  });
  $('restart-trace').addEventListener('click', () => { if (draft || !prediction) return; cursor = 0; announce('prediction-status', '保留本轮预测，从第一步重新核对。'); renderTrace(); });
  $('case-kind').addEventListener('change', resetAnalysis);
  for (const id of analysisIds) $(id).addEventListener('input', () => { analysisCorrect = false; announce('analysis-status', '情形答案已改变，旧确认已失效，请重新核对。'); });
  $('analysis-form').addEventListener('submit', event => {
    event.preventDefault(); if (draft || !summary.caseCount) return;
    const answers = analysisIds.map(id => Model.parseCount($(id).value));
    if (answers.includes(null)) { analysisCorrect = false; announce('analysis-status', '请填写四个0—256的非负整数；空白不能作为0。', 'error'); return; }
    const expected = ['linear', 'binary'].flatMap(algorithm => ['best', 'worst'].map(extreme => summary.extremes[algorithm][extreme].visits));
    analysisCorrect = answers.every((answer, i) => answer === expected[i]);
    announce('analysis-status', analysisCorrect ? '四项情形成本均正确。可查看实际目标见证，并与单次轨迹区分。' : '情形成本尚未全对。请确认分析的是成功、缺失还是全部目标，再结合见证修正。', analysisCorrect ? 'success' : 'error');
    if (analysisCorrect && growthDisclosure && !growthDisclosure.open) {
      growthDisclosure.open = true;
      renderGrowth();
    }
    recordAttempt();
  });
  $('toggle-reference').addEventListener('click', () => { if (draft) return; const open = $('case-reference').hidden; if (open) renderReference(); $('case-reference').hidden = !open; $('toggle-reference').setAttribute('aria-expanded', String(open)); });
  $('retry-save').addEventListener('click', saveCompletion);
  $('clear-practice').addEventListener('click', () => { history.length = 0; practiceComplete = false; saveFailed = false; applyConfig(run.size, run.target); });
  window.addEventListener('pageshow', renderProgress); window.addEventListener('storage', renderProgress); window.addEventListener('kv-progress-changed', renderProgress);
  applyConfig(7, 8);
})();
