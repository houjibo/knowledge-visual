(() => {
  const topics = window.KV_TOPIC_CATALOG;
  if (!Array.isArray(topics)) return;
  const section = document.getElementById('site-search');
  const query = document.getElementById('site-query');
  const subject = document.getElementById('site-subject');
  const stage = document.getElementById('site-stage');
  const clear = document.getElementById('site-clear');
  const status = document.getElementById('site-search-status');
  const results = document.getElementById('site-results');
  const currentScript = document.currentScript;
  const taskCatalogUrl = currentScript && currentScript.src
    ? new URL('task-catalog.js', currentScript.src).href
    : new URL('assets/task-catalog.js', window.location.href).href;
  const subjectNames = {math: '数学', physics: '物理', chemistry: '化学', science: '科学', computer: '计算机', ai: '人工智能', 'simulation-world': '模拟世界'};
  const stageNames = {primary: '小学', middle: '初中', high: '高中', uni: '大学'};

  function initialize(taskCatalog) {
    const tasks = Array.isArray(taskCatalog) ? taskCatalog : [];
    const catalog = [...topics, ...tasks];
    const hasTasks = tasks.length > 0;
    if (hasTasks) {
      const title = section.querySelector('h2');
      const help = section.querySelector('h2 + p');
      if (title) title.textContent = '🔎 查找主题或学习任务';
      if (help) help.textContent = '输入概念或任务关键词，直接找到可操作的互动内容；模拟世界主题不按学段分类。';
      query.placeholder = '例如：分数、运动、描点';
      results.setAttribute('aria-label', '主题与任务查找结果');
    }

    function update() {
      const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const searching = terms.length > 0 || subject.value || stage.value;
      results.replaceChildren();
      results.hidden = !searching;
      if (!searching) {
        status.textContent = '输入关键词，或选择学科和学段';
        return;
      }
      const matches = catalog.filter(item => {
        const legacyComputerAiAlias = item.kind !== 'task' && (item.subject === 'computer' || item.subject === 'ai')
          ? '计算机与人工智能' : '';
        const text = [item.title, ...(item.aliases || []), subjectNames[item.subject], legacyComputerAiAlias,
          item.stage ? stageNames[item.stage] : ''].join(' ').toLowerCase();
        return (!subject.value || item.subject === subject.value) &&
          (!stage.value || item.stage === stage.value) && terms.every(term => text.includes(term));
      });
      matches.forEach(item => {
        const link = document.createElement('a');
        link.className = 'site-result';
        link.href = item.path;
        const title = document.createElement('strong');
        title.textContent = item.title;
        const meta = document.createElement('span');
        const category = item.stage ? `${subjectNames[item.subject]} · ${stageNames[item.stage]}` : subjectNames[item.subject];
        meta.textContent = item.kind === 'task' ? `学习任务 · ${category}` : category;
        link.append(title, meta);
        results.appendChild(link);
      });
      status.textContent = matches.length ? `找到 ${matches.length} 个结果`
        : `没有找到相关${hasTasks ? '主题或任务' : '主题'}，请尝试其他关键词或筛选条件`;
    }

    query.addEventListener('input', update);
    subject.addEventListener('change', update);
    stage.addEventListener('change', update);
    clear.addEventListener('click', () => {
      query.value = '';
      subject.value = '';
      stage.value = '';
      update();
      query.focus();
    });
    section.hidden = false;
  }

  if (Array.isArray(window.KV_TASK_CATALOG)) {
    initialize(window.KV_TASK_CATALOG);
    return;
  }
  const taskScript = document.createElement('script');
  taskScript.src = taskCatalogUrl;
  taskScript.onload = () => initialize(window.KV_TASK_CATALOG);
  taskScript.onerror = () => initialize([]);
  document.head.appendChild(taskScript);
})();
