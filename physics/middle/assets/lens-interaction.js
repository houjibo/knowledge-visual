(() => {
  const tabsContainer = document.querySelector('.tabs');
  const stage = document.querySelector('.stage');
  const panel = document.getElementById('panel');
  const originalTabs = [...tabsContainer.querySelectorAll('.tab')];
  const tabEntries = originalTabs.map((source, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = source.className;
    button.dataset.tab = source.dataset.tab;
    button.id = `lens-tab-${source.dataset.tab}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', 'lens-panel');
    button.textContent = source.textContent.trim();
    source.replaceWith(button);
    return { button, source, index };
  });

  tabsContainer.setAttribute('role', 'tablist');
  tabsContainer.setAttribute('aria-label', '透镜学习模式');
  stage.id = 'lens-panel';
  stage.setAttribute('role', 'tabpanel');
  stage.setAttribute('tabindex', '0');

  let quizLoopActive = false;
  let quizFrame = null;
  const quizSelections = new Map();
  const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window);
  const nativeCancelAnimationFrame = window.cancelAnimationFrame.bind(window);

  function stopQuizLoop() {
    quizLoopActive = false;
    if (quizFrame !== null) {
      nativeCancelAnimationFrame(quizFrame);
      quizFrame = null;
    }
  }

  function syncTabs() {
    const selected = tabEntries.find(entry => entry.source.classList.contains('active')) || tabEntries[0];
    tabEntries.forEach(entry => {
      const isSelected = entry === selected;
      entry.button.classList.toggle('active', isSelected);
      entry.button.setAttribute('aria-selected', String(isSelected));
      entry.button.tabIndex = isSelected ? 0 : -1;
    });
    stage.setAttribute('aria-labelledby', selected.button.id);
  }

  function selectTab(button) {
    stopQuizLoop();
    tabEntries.forEach(entry => entry.source.classList.toggle('active', entry.button === button));
    currentTab = button.dataset.tab;
    if (currentTab === 'quiz') quizLoopActive = true;
    syncTabs();
    init();
  }

  tabEntries.forEach(({ button }, index) => {
    button.addEventListener('click', () => selectTab(button));
    button.addEventListener('keydown', event => {
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabEntries.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabEntries.length) % tabEntries.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabEntries.length - 1;
      else return;
      event.preventDefault();
      const next = tabEntries[nextIndex].button;
      next.click();
      next.focus();
    });
  });

  function addPrompt(text, anchor) {
    const prompt = document.createElement('p');
    prompt.id = 'lens-task-prompt';
    prompt.className = 'lens-task-prompt';
    prompt.textContent = text;
    if (anchor) anchor.before(prompt);
    else panel.prepend(prompt);
    return prompt;
  }

  function makeExplanations(nodes, summaryText) {
    const content = nodes.filter(node => node && node.isConnected && node.parentNode === panel);
    if (!content.length) return null;
    const details = document.createElement('details');
    details.id = 'lens-explanations';
    details.className = 'lens-explanations';
    const summary = document.createElement('summary');
    summary.textContent = summaryText;
    details.append(summary);
    content[0].before(details);
    content.forEach(node => details.append(node));
    return details;
  }

  function decorateTracePanel() {
    const description = panel.querySelector('.desc');
    const equation = panel.querySelector('.equation');
    const steps = panel.querySelector('.steps');
    addPrompt('🎯 预测挑战：物距跨过 2f 后，像会变大还是变小？拖动滑块试一试。', description);
    makeExplanations([description, equation, steps], '查看光线规则、公式和观察步骤');
    decorateSliders();
  }

  function decorateSliders() {
    for (const id of ['s_u', 's_h', 's_f']) {
      const input = panel.querySelector(`#${id}`);
      if (!input) continue;
      const label = input.parentElement.querySelector('label');
      if (!label) continue;
      label.htmlFor = id;
      input.setAttribute('aria-label', label.textContent.trim());
      const output = input.nextElementSibling?.textContent.trim() || '';
      input.setAttribute('aria-valuetext', `${label.textContent.trim()} ${input.value} px，当前显示 ${output}`);
    }
  }

  function decorateComparison() {
    const modeSwitch = panel.querySelector('.mode-switch');
    const description = panel.querySelector('.desc');
    const steps = panel.querySelector('.steps');
    addPrompt('先猜一猜：平行光通过这片透镜后会聚还是发散？切换透镜检验。', description);
    makeExplanations([description, steps], '查看透镜区别与观察提示');
    enhanceModeButtons();
  }

  function decorateApplication() {
    const modeSwitch = panel.querySelector('.mode-switch');
    const description = panel.querySelector('.desc');
    const equation = panel.querySelector('.equation');
    const prompts = {
      camera: '📷 预测挑战：照相机在底片上形成的像是正立还是倒立？',
      projector: '📽️ 预测挑战：投影片在 f 与 2f 之间时，屏幕上的像会放大还是缩小？',
      magnifier: '🔍 预测挑战：放大镜中看到的虚像是正立还是倒立？',
    };
    addPrompt(prompts[appMode] || prompts.camera, description);
    makeExplanations([description, equation], '查看物距条件和成像解释');
    enhanceModeButtons();
  }

  function enhanceModeButtons() {
    for (const source of [...panel.querySelectorAll('.mode-btn')]) {
      if (source.tagName === 'BUTTON') continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = source.className;
      for (const attribute of source.attributes) {
        if (attribute.name !== 'class') button.setAttribute(attribute.name, attribute.value);
      }
      button.textContent = source.textContent.trim();
      button.setAttribute('aria-pressed', String(source.classList.contains('active')));
      source.replaceWith(button);
      button.addEventListener('click', () => {
        const lensType = button.getAttribute('data-t');
        const appType = button.getAttribute('data-a');
        if (lensType !== null) {
          cmpType = lensType;
          initCompare();
          panel.querySelector(`.mode-btn[data-t="${lensType}"]`)?.focus();
        } else if (appType !== null) {
          appMode = appType;
          initApp();
          panel.querySelector(`.mode-btn[data-a="${appType}"]`)?.focus();
        }
      });
    }
  }

  function renderQuizFeedback(selectedIndex) {
    const question = quizzes[quizIdx];
    const options = [...panel.querySelectorAll('.quiz-opt')];
    const correct = selectedIndex === question.ans;
    options.forEach(option => option.setAttribute('aria-disabled', 'true'));
    options[selectedIndex]?.classList.add(correct ? 'correct' : 'wrong');
    if (!correct) options[question.ans]?.classList.add('correct');

    const result = panel.querySelector('#qres');
    result.replaceChildren();
    const message = document.createElement('span');
    message.style.color = correct ? '#10b981' : '#ef4444';
    message.textContent = correct ? `✅ 正确！${question.explain}` : `❌ 不对。${question.explain}`;
    result.append(message);

    if (quizIdx < quizzes.length - 1) {
      const next = document.createElement('button');
      next.id = 'nextq';
      next.type = 'button';
      next.textContent = '下一题 →';
      result.append(document.createElement('br'), next);
      next.addEventListener('click', () => {
        quizIdx += 1;
        renderQuiz();
        panel.querySelector('.quiz-opt')?.focus();
      });
    } else {
      const finish = document.createElement('span');
      finish.className = 'lens-quiz-finished';
      finish.textContent = '🎉 闯关完成！你已经掌握了透镜的基本知识！';
      result.append(document.createElement('br'), finish);
    }
  }

  function decorateQuiz() {
    const result = panel.querySelector('#qres');
    if (!result) return;
    result.setAttribute('role', 'status');
    result.setAttribute('aria-live', 'polite');
    result.setAttribute('aria-atomic', 'true');
    for (const source of [...panel.querySelectorAll('.quiz-opt')]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = source.className;
      button.dataset.i = source.dataset.i;
      button.textContent = source.textContent.trim();
      button.setAttribute('aria-controls', 'qres');
      source.replaceWith(button);
      button.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const selectedIndex = Number(button.dataset.i);
        const question = quizzes[quizIdx];
        quizSelections.set(quizIdx, selectedIndex);
        if (selectedIndex === question.ans) bumpCorrect();
        renderQuizFeedback(selectedIndex);
      });
    }
    const saved = quizSelections.get(quizIdx);
    if (saved !== undefined) {
      quizAnswered = true;
      renderQuizFeedback(saved);
    }
  }

  function updateCanvasAccessibleName() {
    const canvas = document.getElementById('cv');
    if (currentTab === 'quiz') {
      canvas.setAttribute('aria-hidden', 'true');
      canvas.removeAttribute('aria-label');
      canvas.removeAttribute('role');
      return;
    }
    canvas.removeAttribute('aria-hidden');
    canvas.setAttribute('role', 'img');
    const heading = panel.querySelector('h3')?.textContent.trim() || '透镜示意图';
    const facts = [...(panel.querySelector('.info-grid')?.children || [])]
      .map(item => item.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const sliderReadings = [...panel.querySelectorAll('input[type="range"]')]
      .map(input => `${input.labels?.[0]?.textContent.trim() || input.getAttribute('aria-label')} ${input.value}`)
      .filter(Boolean);
    canvas.setAttribute('aria-label', `${heading}。${[...facts, ...sliderReadings].join('；')}`);
  }

  const originalInitTrace = window.initTrace;
  window.initTrace = function (...args) {
    const activeId = document.activeElement?.id;
    const result = originalInitTrace.apply(this, args);
    decorateTracePanel();
    updateCanvasAccessibleName();
    if (activeId && /^s_[uhf]$/.test(activeId)) panel.querySelector(`#${activeId}`)?.focus();
    return result;
  };

  const originalInitCompare = window.initCompare;
  window.initCompare = function (...args) {
    const result = originalInitCompare.apply(this, args);
    decorateComparison();
    updateCanvasAccessibleName();
    return result;
  };

  const originalInitApp = window.initApp;
  window.initApp = function (...args) {
    const result = originalInitApp.apply(this, args);
    decorateApplication();
    updateCanvasAccessibleName();
    return result;
  };

  const originalRenderQuiz = window.renderQuiz;
  window.renderQuiz = function (...args) {
    const result = originalRenderQuiz.apply(this, args);
    decorateQuiz();
    updateCanvasAccessibleName();
    return result;
  };

  window.initQuiz = function () {
    clearCanvas();
    renderQuiz();
    drawQuizBg();
    updateCanvasAccessibleName();
  };

  const originalDrawQuizBg = window.drawQuizBg;
  window.drawQuizBg = function (...args) {
    const requestAnimationFrame = window.requestAnimationFrame;
    window.requestAnimationFrame = callback => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
      quizFrame = nativeRequestAnimationFrame(time => {
        quizFrame = null;
        if (quizLoopActive) callback(time);
      });
      return quizFrame;
    };
    try {
      return originalDrawQuizBg.apply(this, args);
    } finally {
      window.requestAnimationFrame = requestAnimationFrame;
    }
  };

  if (currentTab === 'trace') decorateTracePanel();
  syncTabs();
  updateCanvasAccessibleName();
})();
