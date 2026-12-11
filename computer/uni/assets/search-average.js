(function () {
  'use strict';
  const $ = id => document.getElementById(id), Model = window.SearchAverageModel;
  const algorithms = ['linear', 'binary'], names = {linear: '顺序', binary: '二分'};
  const meanIds = algorithms.flatMap(a => ['mean-' + a + '-n', 'mean-' + a + '-d']);
  const partIds = algorithms.flatMap(a => ['part-' + a + '-n', 'part-' + a + '-d']);
  function announce(id, text, kind = '') { $(id).textContent = text; $(id).className = 'status-box' + (kind ? ' ' + kind : ''); }
  function savedRecord() {
    try { return window.SubjectProgress && typeof window.SubjectProgress.read === 'function' ? window.SubjectProgress.read('computer', 'uni') : null; }
    catch (_) { return null; }
  }
  function unavailable() {
    announce('distribution-status', '平均成本模型不可用，本轮不能核验；说明和原有导航仍可阅读。', 'error');
    const saved = savedRecord();
    $('average-progress').textContent = saved && saved['search-average'] === true
      ? '本机已记录完成本页有限练习；当前模型不可用，本轮尚不能核验。'
      : saved === null ? '本机记录暂不可读取；当前模型不可用，本轮尚不能核验。'
        : '当前模型不可用，本轮未核验；不会因此写入或删除本机记录。';
  }
  if (!Model || Model.available !== true || !['inspect', 'parseFraction', 'gradePrediction'].every(m => typeof Model[m] === 'function')) { unavailable(); return; }
  document.querySelectorAll('[data-average-control]').forEach(control => { control.disabled = false; });
  let size = 7, report = null, meanCorrect = false, partCorrect = false, complete = false, saveFailed = false;
  const history = [];
  const fraction = r => r === null ? '未定义' : r.denominator === 1 ? String(r.numerator) : r.numerator + '/' + r.denominator;
  const equal = (a, b) => a && b && a.numerator * b.denominator === b.numerator * a.denominator;
  function integer(raw, maximum) {
    if (!/^(0|[1-9]\d*)$/.test(raw.trim())) return null;
    const value = Number(raw.trim()); return Number.isSafeInteger(value) && value <= maximum ? value : null;
  }
  function answers(prefix) {
    return Object.fromEntries(algorithms.map(a => [a, {numerator: $(prefix + a + '-n').value, denominator: $(prefix + a + '-d').value}]));
  }
  function clearAnswers(ids) { ids.forEach(id => { $(id).value = ''; }); }
  function renderProgress() {
    const saved = savedRecord(), done = saved !== null && saved['search-average'] === true;
    $('average-progress').textContent = done ? (report ? '本机已记录完成本页有限练习；重练不会删除原记录。' : '本机已记录完成本页有限练习；当前分布未核验，原记录保留。')
      : complete ? saveFailed ? '本页有限练习已完成，但本机保存失败；可重试保存。' : '本页有限练习已完成，本机记录尚未保存。'
        : saved === null ? '本机进度暂不可读取；仍可继续练习，本轮未产生新完成。' : '尚未完成同规模的两个合格分布，本机未记录。';
    $('retry-average-save').hidden = done || !complete;
    $('average-history').replaceChildren(...history.map((row, i) => {
      const li = document.createElement('li');
      li.textContent = `分布${i + 1}：n=${row.size}，${row.mixed ? '含成功与缺失质量' : '仅一类事件有正质量'}；顺序均值${row.linear}、二分均值${row.binary}，${row.comparison === 'tie' ? '两种期望相同' : names[row.comparison] + '期望较少'}；两均值及一个正质量事件的两项贡献已主动核对。`;
      return li;
    }));
  }
  function saveCompletion() {
    if (!complete) return;
    try { saveFailed = !(window.SubjectProgress && typeof window.SubjectProgress.markComplete === 'function' && window.SubjectProgress.markComplete('computer', 'uni', 'search-average') === true); }
    catch (_) { saveFailed = true; }
    renderProgress();
  }
  function controls() {
    const ready = !!report;
    $('average-kind').disabled = !ready;
    for (const id of meanIds) $(id).disabled = !ready;
    for (const id of [...partIds, 'contribution-target', 'check-contribution', 'toggle-average-reference', 'record-distribution']) $(id).disabled = !ready;
    $('check-average').disabled = !ready || !report.groups[$('average-kind').value].defined;
  }
  function invalidate(message) {
    report = null; meanCorrect = false; partCorrect = false;
    clearAnswers([...meanIds, ...partIds]);
    $('mean-visual').hidden = true; $('average-reference').hidden = true;
    $('toggle-average-reference').setAttribute('aria-expanded', 'false');
    $('distribution-summary').textContent = ''; $('group-status').textContent = '权重草稿未应用，旧概率和均值已清除。';
    $('contribution-question').textContent = '应用完整权重后选择贡献事件。';
    announce('average-status', '旧预测确认已失效，请应用分布后重新填写。');
    announce('contribution-status', '旧贡献确认已失效。');
    announce('practice-feedback', '当前分布未确认；已完成的本页练习和已存记录保留。');
    announce('distribution-status', message); controls(); renderProgress();
  }
  function buildWeights(n, weights) {
    size = n; $('average-size').value = String(n);
    $('weight-inputs').replaceChildren(...Array.from({length: 2 * n + 1}, (_, i) => {
      const target = i + 1, label = document.createElement('label'), input = document.createElement('input');
      label.className = 'weight-card'; label.htmlFor = 'weight-' + target;
      label.append(`目标${target}（${target % 2 ? '缺失' : '成功'}）权重`);
      input.id = 'weight-' + target; input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'off';
      input.value = weights ? String(weights[i]) : '';
      input.addEventListener('input', () => invalidate('权重草稿已改变；请重新应用全部权重。'));
      label.append(input); return label;
    }));
  }
  function updateContribution() {
    partCorrect = false; clearAnswers(partIds);
    const row = report && report.rows.find(r => r.target === Number($('contribution-target').value));
    $('contribution-question').textContent = row ? `目标${row.target}的概率${fraction(row.probability)}；顺序检查${row.checks.linear}次，二分检查${row.checks.binary}次。请用各自成本乘这个概率。` : '';
    announce('contribution-status', '尚未核对本事件的两项总期望贡献。');
  }
  function renderReference() {
    if (!report) return;
    $('average-rows').replaceChildren(...report.rows.map(row => {
      const tr = document.createElement('tr');
      for (const value of [row.target, row.present ? '成功' : '缺失', row.weight, fraction(row.probability), row.checks.linear, row.checks.binary, fraction(row.contribution.linear), fraction(row.contribution.binary)]) {
        const td = document.createElement('td'); td.textContent = value; tr.append(td);
      }
      return tr;
    }));
    $('sum-status').textContent = `全部事件的概率和为1。各项贡献分别求和：顺序${fraction(report.groups.all.expected.linear)}次，二分${fraction(report.groups.all.expected.binary)}次。参考不代填或确认练习。`;
    const g = report.groups[$('average-kind').value], bounds = b => b.best === null ? '无事件' : b.best + '—' + b.worst + '次';
    $('range-status').textContent = `当前所选组的完整域与支持集范围分别比较：顺序完整域${bounds(g.fullDomain.linear)}，正权重支持集${bounds(g.positiveSupport.linear)}；二分完整域${bounds(g.fullDomain.binary)}，正权重支持集${bounds(g.positiveSupport.binary)}。概率为0不删除完整域事件；没有正质量事件时，支持集无极值，条件均值未定义。`;
  }
  function updateGroup() {
    meanCorrect = false; clearAnswers(meanIds); $('mean-visual').hidden = true;
    if (!report) return;
    const kind = $('average-kind').value, group = report.groups[kind];
    $('group-status').textContent = `本组完整域${group.eventCount}个事件，正权重支持集${group.supportedEventCount}个；质量${group.mass}/${report.totalWeight}，概率${fraction(group.probability)}。` + (group.defined ? `均值在本组用总权重${group.mass}归一化；${kind === 'all' ? '这是全部事件的期望。' : '这是已知属于本组时的条件均值，不是对总期望的贡献。'}` : '本组概率为0，条件均值未定义，不能填写0冒充。');
    announce('average-status', group.defined ? '尚未提交当前范围的两种平均次数。' : '本组没有正概率事件，条件均值未定义；仍可查看完整域与空支持集。');
    renderReference(); controls();
  }
  function apply(n, weights) {
    invalidate('正在核对完整分布。');
    let result;
    try { result = Model.inspect(n, weights); } catch (_) { announce('distribution-status', '模型当前无法核验，请重新加载资源；未生成均值或完成。', 'error'); return; }
    if (!result || !result.valid || !Array.isArray(result.rows) || !result.groups || !result.groups.all) {
      announce('distribution-status', result && result.code === 'zero-mass' ? '总权重必须大于0；全0分布没有概率或均值。' : '分布无效或模型依赖不可用；每项须为0—100整数，不能留空，本轮未核验。', 'error'); return;
    }
    report = result;
    announce('distribution-status', `已应用n=${n}的完整权重，W=${report.totalWeight}；旧答案已清除。这是明示的假想分布。`);
    $('distribution-summary').textContent = `成功总权重${report.groups.found.mass}，缺失总权重${report.groups.missing.mass}；逐目标概率和为1，缺失间隙分别保留。`;
    $('contribution-target').replaceChildren(...report.rows.filter(r => r.weight > 0).map(row => {
      const option = document.createElement('option'); option.value = String(row.target); option.textContent = '目标' + row.target + (row.present ? '（成功）' : '（缺失）'); return option;
    }));
    updateGroup(); updateContribution(); controls(); renderProgress();
  }
  function usePreset(kind) {
    const n = integer($('average-size').value, 8);
    if (n === null) { invalidate('n须为0—8整数；示例未应用。'); return; }
    if (n === 0 && ['first', 'middle', 'found'].includes(kind)) { invalidate('空数组没有成功事件；请选择缺失或全部代表的明确权重。'); return; }
    const middleTarget = 2 * Math.floor((1 + n) / 2);
    const weights = Array.from({length: 2 * n + 1}, (_, i) => {
      const target = i + 1;
      return Number(kind === 'all' || kind === 'found' && target % 2 === 0 || kind === 'missing' && target % 2 === 1 || kind === 'first' && target === 2 || kind === 'middle' && target === middleTarget);
    });
    buildWeights(n, weights); apply(n, weights);
  }
  $('average-size').addEventListener('input', () => invalidate('规模草稿已改变；建立新规模清单，或主动选择一个示例分布。'));
  $('size-form').addEventListener('submit', event => {
    event.preventDefault(); const n = integer($('average-size').value, 8);
    if (n === null) { invalidate('n须为0—8整数；未建立清单。'); return; }
    buildWeights(n, null); invalidate(`已建立n=${n}的${2*n+1}个空权重；请逐项填写或主动选择示例。`);
  });
  $('weights-form').addEventListener('submit', event => {
    event.preventDefault();
    if (integer($('average-size').value, 8) !== size) { invalidate('规模与清单不一致，请先建立新规模的清单。'); return; }
    apply(size, Array.from({length: 2 * size + 1}, (_, i) => integer($('weight-' + (i + 1)).value, 100)));
  });
  for (const kind of ['all', 'first', 'middle', 'found', 'missing']) $('weights-' + kind).addEventListener('click', () => usePreset(kind));
  $('average-kind').addEventListener('change', updateGroup);
  for (const id of meanIds) $(id).addEventListener('input', () => { meanCorrect = false; $('mean-visual').hidden = true; announce('average-status', '答案已改变，旧预测确认失效；请重新核对。'); });
  for (const id of partIds) $(id).addEventListener('input', () => { partCorrect = false; announce('contribution-status', '贡献答案已改变，旧确认失效；请重新核对。'); });
  $('average-prediction').addEventListener('submit', event => {
    event.preventDefault(); if (!report) return;
    const kind = $('average-kind').value;
    let result;
    try { result = Model.gradePrediction(size, report.weights, answers('mean-'), kind); } catch (_) { result = null; }
    meanCorrect = !!result && result.valid === true && result.allCorrect === true;
    if (!result || !result.valid) { announce('average-status', '本次未核验：请填写合法整数分子和正整数分母；零概率组没有条件均值。', 'error'); return; }
    const g = report.groups[kind];
    announce('average-status', (meanCorrect ? '两项平均次数均正确。' : '平均次数尚未全对。') + `当前范围：顺序${fraction(g.expected.linear)}次，二分${fraction(g.expected.binary)}次。`, meanCorrect ? 'success' : 'error');
    for (const a of algorithms) {
      $(a + '-mean-value').textContent = fraction(g.expected[a]) + '次';
      $(a + '-mean-bar').style.width = (size ? 100 * g.expected[a].numerator / g.expected[a].denominator / size : 0) + '%';
    }
    $('mean-visual').hidden = false;
  });
  $('contribution-target').addEventListener('change', updateContribution);
  $('contribution-form').addEventListener('submit', event => {
    event.preventDefault(); if (!report) return;
    const row = report.rows.find(r => r.target === Number($('contribution-target').value));
    const submitted = answers('part-');
    const parsed = Object.fromEntries(algorithms.map(a => [a, Model.parseFraction(submitted[a])]));
    if (!parsed.linear || !parsed.binary) { partCorrect = false; announce('contribution-status', '请填写两组合法整数分子及正整数分母；空白和零分母不作为0。', 'error'); return; }
    partCorrect = algorithms.every(a => equal(parsed[a], row.contribution[a]));
    announce('contribution-status', partCorrect ? `两项贡献均正确：顺序${fraction(row.contribution.linear)}，二分${fraction(row.contribution.binary)}。这是对全部总期望的贡献。` : '贡献尚未全对，请用该事件的概率分别乘两种检查次数；不要使用条件组分母。', partCorrect ? 'success' : 'error');
  });
  $('toggle-average-reference').addEventListener('click', () => { if (!report) return; const open = $('average-reference').hidden; renderReference(); $('average-reference').hidden = !open; $('toggle-average-reference').setAttribute('aria-expanded', String(open)); });
  $('record-distribution').addEventListener('click', () => {
    if (!report) return;
    if (size < 4 || $('average-kind').value !== 'all' || !meanCorrect || !partCorrect) { announce('practice-feedback', '当前分布未确认：须n≥4、选“全部事件”，主动核对两种平均次数及一个正权重事件的两项贡献。', 'error'); return; }
    if (history.some(row => row.signature === report.signature)) { announce('practice-feedback', '这个归一化分布已经记录；全部权重按相同比例放大仍是同一分布。'); return; }
    const g = report.groups.all, difference = g.expected.linear.numerator * g.expected.binary.denominator - g.expected.binary.numerator * g.expected.linear.denominator;
    history.push({size, signature: report.signature, mixed: report.groups.found.mass > 0 && report.groups.missing.mass > 0,
      comparison: difference === 0 ? 'tie' : difference < 0 ? 'linear' : 'binary', linear: fraction(g.expected.linear), binary: fraction(g.expected.binary)});
    const qualifies = history.some(a => history.some(b => a.size === b.size && a.signature !== b.signature && a.comparison !== b.comparison && (a.mixed || b.mixed)));
    announce('practice-feedback', qualifies ? '同规模两个不同分布、混合质量和不同期望比较均已满足，本页有限练习已完成。' : '当前分布已确认。还需同规模另一归一化分布，至少一组含两类质量，并呈现不同的期望比较。', 'success');
    if (qualifies && !complete) { complete = true; saveCompletion(); } else renderProgress();
  });
  $('retry-average-save').addEventListener('click', saveCompletion);
  $('clear-average-practice').addEventListener('click', () => { history.length = 0; complete = false; saveFailed = false; const weights = report && report.weights; if (weights) apply(size, weights); else invalidate('本页当前练习已清空；本机已存记录保留。'); renderProgress(); });
  for (const name of ['pageshow', 'storage', 'kv-progress-changed']) window.addEventListener(name, renderProgress);
  usePreset('all');
})();
