/* The draft is separate from the pupil's two saved paper-box designs. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const sheets = {small: [12, 8], large: [14, 10]};
  const blocks = {short: [7, 4], long: [9, 5]};
  const names = {a: '甲', b: '乙'};
  const saved = {a: null, b: null};
  const paper = byId('boxPaper');
  const cut = byId('boxCut');
  const block = byId('boxBlock');
  const choice = byId('boxChoice');
  const reason = byId('boxReason');
  const feedback = byId('boxDecisionFeedback');

  function draft() {
    const [length, width] = sheets[paper.value];
    const height = Number(cut.value);
    return {length, width, height, floorLength: length - 2 * height, floorWidth: width - 2 * height};
  }

  function sameDesign(first, second) {
    return first && second && first.length === second.length && first.width === second.width && first.height === second.height;
  }

  function dimensions(plan) {
    return '盒底 ' + plan.floorLength + ' × ' + plan.floorWidth + ' cm，盒壁 ' + plan.height + ' cm';
  }

  function drawDraft() {
    const plan = draft();
    const net = byId('boxNet');
    net.style.aspectRatio = plan.length + ' / ' + plan.width;
    net.style.gridTemplateColumns = [plan.height, plan.floorLength, plan.height].map(n => n + 'fr').join(' ');
    net.style.gridTemplateRows = [plan.height, plan.floorWidth, plan.height].map(n => n + 'fr').join(' ');
    byId('boxDraftDimensions').textContent = dimensions(plan) + '。';
  }

  function problems(plan) {
    const [length, width] = blocks[block.value];
    const result = [];
    if (plan.floorLength < length || plan.floorWidth < width) {
      result.push('底面放不下 ' + length + ' × ' + width + ' cm 的积木');
    }
    if (plan.height < 2) result.push('盒壁只有 ' + plan.height + ' cm，需要至少 2 cm');
    return result;
  }

  function renderSaved(showChecks = false) {
    for (const key of Object.keys(saved)) {
      const plan = saved[key];
      if (!plan) continue;
      const stock = '原纸 ' + plan.length + ' × ' + plan.width + ' cm，裁角 ' + plan.height + ' cm。';
      let summary = stock + '\n' + dimensions(plan) + '。';
      if (showChecks) {
        const issues = problems(plan);
        summary += '\n' + (issues.length ? issues.join('；') : '积木能平放，盒壁够高') + '。';
      }
      byId(key === 'a' ? 'boxSavedA' : 'boxSavedB').textContent = summary;
    }
  }

  function clearDecision(message) {
    choice.value = '';
    reason.value = '';
    feedback.textContent = message;
  }

  function decisionMessage() {
    if (!saved.a || !saved.b) return '先把两张草图分别存为方案甲和方案乙。';
    if (sameDesign(saved.a, saved.b)) {
      return '两个方案相同。换张纸或改裁角，再存入其中一个方案。';
    }
    if (!choice.value || !reason.value) return '先选一个决定，再给出依据。';
    const fitKeys = Object.keys(saved).filter(key => problems(saved[key]).length === 0);
    if (choice.value === 'none') {
      if (fitKeys.length) return fitKeys.map(key => names[key]).join('、') + '能装下积木，盒壁也够高。再看两个方案。';
      return reason.value === 'neither' ? '决定有依据。两种都要改，看看每个盒子的底面和盒壁，再修订草图。' : '两种都要改，请指出它们各自没有满足的尺寸要求。';
    }
    const selected = saved[choice.value];
    const issues = problems(selected);
    if (issues.length) return '方案' + names[choice.value] + '还需修改：' + issues.join('；') + '。';
    if (reason.value === 'fits') return '决定有依据。方案' + names[choice.value] + '能平放积木，盒壁也达到至少 2 cm 的要求。';
    if (reason.value === 'neither') return '这个方案可以平放积木，盒壁也够高。请重新选择理由。';
    if (fitKeys.length !== 2) return '先看尺寸，两种方案没有同时满足要求。';
    const otherKey = choice.value === 'a' ? 'b' : 'a';
    const area = selected.length * selected.width;
    const otherArea = saved[otherKey].length * saved[otherKey].width;
    if (area === otherArea) return '两张原纸面积相同。比较尺寸，重新说明选择理由。';
    if (area > otherArea) return '方案' + names[otherKey] + '的原纸更小。请再比较两张纸。';
    return '决定有依据。两种都合适，方案' + names[choice.value] + '用 ' + area + ' cm² 的原纸，另一种用 ' + otherArea + ' cm²。';
  }

  for (const input of [paper, cut]) input.addEventListener('change', drawDraft);
  document.querySelectorAll('[data-box-save]').forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.boxSave;
      const plan = draft();
      if (sameDesign(saved[key], plan)) return;
      saved[key] = plan;
      renderSaved();
      clearDecision('已存入方案' + names[key] + '。' + (saved.a && saved.b ? '请比较两种方案。' : '再存入另一张草图。'));
    });
  });
  block.addEventListener('change', () => {
    renderSaved();
    clearDecision('积木换了。用新的长和宽检查已存方案。');
  });
  for (const input of [choice, reason]) {
    input.addEventListener('change', () => {
      renderSaved();
      feedback.textContent = '选好决定和理由后，核对一次。';
    });
  }
  byId('boxJudge').addEventListener('click', () => {
    const distinct = saved.a && saved.b && !sameDesign(saved.a, saved.b);
    renderSaved(Boolean(distinct && choice.value && reason.value));
    feedback.textContent = decisionMessage();
  });
  drawDraft();
})();
