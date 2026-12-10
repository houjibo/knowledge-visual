(function (root) {
  'use strict';
  function create(options) {
    const doc = root.document;
    let host = null, boundGraph = null, boundKey = null, dirty = true;
    let task = 'matrix', example = 'triangle-isolate', pair = [null, null];
    let values = [], rows = [], revealed = false, lastChange = null;
    let feedback = {outcome: 'idle', text: '请填写后核验；未填与空邻居不同。'};
    const api = () => options.getModel();
    const label = id => options.label(id);
    const labels = ids => ids.map(label).join('、') || '空集';
    const ready = info => info.valid && info.ids.length > 0 && info.ids.length <= 5;
    function element(tag, attrs = {}, ...children) {
      const result = doc.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) {
        if (value !== false && value !== null && value !== undefined) result.setAttribute(name, value === true ? '' : String(value));
      }
      for (const child of children.flat(Infinity)) if (child !== null && child !== undefined) result.append(child);
      return result;
    }
    function button(id, text, action, disabled = false) {
      const result = element('button', {type: 'button', id, class: 'mode-btn', disabled}, text);
      result.addEventListener('click', action);
      return result;
    }
    function focus(id) { doc.getElementById(id)?.focus({preventScroll: true}); }
    function facts() {
      try {
        if (!api() || typeof api().represent !== 'function') return {valid: false, reason: 'unavailable'};
        const graph = options.getGraph();
        return api().represent(graph.nodes, graph.edges);
      } catch { return {valid: false, reason: 'invalid-graph'}; }
    }
    function boundary(info) {
      if (!info.valid) return '表示模型尚未准备好，填写核验暂不可用；原图仍可查看。';
      if (!info.ids.length) return '没有顶点，不能用空答案完成填写；请载入示例或先建图。';
      if (info.ids.length > 5) return `当前有 ${info.ids.length} 个顶点；本片填写先限 1—5 点，请载入小图示例或在自由建图中减少顶点。`;
      return null;
    }
    function resetAnswers(info, notice) {
      values = ready(info) ? info.ids.map(() => info.ids.map(() => null)) : [];
      rows = ready(info) ? info.ids.map(id => ({id, picked: [], neighbors: null})) : [];
      revealed = false; lastChange = null;
      feedback = {outcome: 'idle', text: notice};
      if (info.valid && (!info.ids.includes(pair[0]) || !info.ids.includes(pair[1]))) pair = [info.ids[0] ?? null, info.ids[1] ?? info.ids[0] ?? null];
    }
    function sync() {
      const info = facts(), graph = options.getGraph(), key = info.valid ? info.graphKey : null;
      const changed = dirty || graph !== boundGraph || key !== boundKey;
      if (changed) {
        resetAnswers(info, dirty ? feedback.text : '图已改变，旧答案已清除；请填写当前图。');
        boundGraph = graph; boundKey = key; dirty = false;
      }
      return {info, changed};
    }
    function invalidate(notice = '图已改变，旧答案已清除；请填写当前图。') {
      dirty = true; values = []; rows = []; revealed = false; lastChange = null;
      feedback = {outcome: 'idle', text: notice};
    }
    function showFeedback(info = facts()) {
      const status = host?.querySelector('#adjStatus');
      if (status) { status.textContent = boundary(info) || feedback.text; status.dataset.outcome = ready(info) ? feedback.outcome : 'unavailable'; }
    }
    function edited(info) { feedback = {outcome: 'idle', text: '填写已改变；请重新核验当前答案。'}; showFeedback(info); }
    function withCurrent(action) {
      const {info, changed} = sync();
      if (changed) { mount(host); return; }
      if (!ready(info)) { showFeedback(info); return; }
      action(info);
    }
    function matrixTable(info, editable) {
      const table = element('table', {class: 'adj-matrix'});
      table.append(element('caption', {}, `${editable ? '填写' : '参考'}矩阵：行点 → 列点；顶点顺序 ${labels(info.ids)}`));
      table.append(element('thead', {}, element('tr', {}, element('th', {scope: 'col'}, '行/列'), info.ids.map(id => element('th', {scope: 'col'}, label(id))))));
      const body = element('tbody');
      info.ids.forEach((rowId, row) => {
        const tr = element('tr', {}, element('th', {scope: 'row'}, label(rowId)));
        info.ids.forEach((columnId, column) => {
          const td = element('td');
          if (editable) {
            const cell = button(`adjCell-${rowId}-${columnId}`, values[row][column] === null ? '?' : String(values[row][column]), () => withCurrent(current => {
              values[row][column] = values[row][column] === null ? 0 : values[row][column] === 0 ? 1 : null;
              cell.textContent = values[row][column] === null ? '?' : String(values[row][column]);
              cell.setAttribute('aria-label', `矩阵 ${label(rowId)} 行 ${label(columnId)} 列：${values[row][column] === null ? '未填写' : values[row][column]}`);
              edited(current);
            }));
            cell.setAttribute('aria-label', `矩阵 ${label(rowId)} 行 ${label(columnId)} 列：${values[row][column] === null ? '未填写' : values[row][column]}`);
            cell.title = '点击依次切换：未填写 → 0 → 1 → 未填写';
            td.append(cell);
          } else td.textContent = String(info.matrix[row][column]);
          tr.append(td);
        });
        body.append(tr);
      });
      table.append(body);
      const region = element('div', {class: 'adj-table-region', tabindex: '0', role: 'region', 'aria-label': editable ? '填写邻接矩阵，可横向滚动' : '参考邻接矩阵，可横向滚动'}, table);
      region.addEventListener('focusin', event => {
        if (event.target.tagName !== 'BUTTON') return;
        event.target.scrollIntoView({block: 'nearest', inline: 'nearest'});
        const box = event.target.getBoundingClientRect(), bounds = region.getBoundingClientRect();
        const headerWidth = event.target.closest('tr').querySelector('th').getBoundingClientRect().width;
        if (box.right > bounds.right - 1) region.scrollLeft += box.right - bounds.right + 1;
        else if (box.left < bounds.left + headerWidth + 1) region.scrollLeft -= bounds.left + headerWidth + 1 - box.left;
      });
      return region;
    }
    function listPractice(info) {
      const result = element('div', {id: 'adjListPractice'});
      rows.forEach(row => {
        const status = element('p', {id: `adjRowStatus-${row.id}`, class: 'adj-row-status'});
        const confirm = button(`adjConfirm-${row.id}`, '确认本行', () => withCurrent(current => {
          row.neighbors = [...row.picked].sort((a, b) => a - b); updateRow(); edited(current);
        }));
        function updateRow() {
          status.textContent = row.neighbors === null ? '本行尚未确认。' : `已确认：${labels(row.neighbors)}`;
          confirm.setAttribute('aria-pressed', row.neighbors === null ? 'false' : 'true');
        }
        const choices = info.ids.map(id => {
          const input = element('input', {type: 'checkbox', id: `adjNeighbor-${row.id}-${id}`, checked: row.picked.includes(id)});
          input.addEventListener('change', () => withCurrent(current => {
            row.picked = input.checked ? [...row.picked, id] : row.picked.filter(value => value !== id);
            row.neighbors = null; updateRow(); edited(current);
          }));
          return element('label', {}, input, `${label(id)}${id === row.id ? '（自身）' : ''}`);
        });
        updateRow();
        result.append(element('fieldset', {class: 'adj-list-row'}, element('legend', {}, `${label(row.id)} 的邻居`),
          element('div', {class: 'adj-neighbor-options'}, choices), confirm, status));
      });
      return result;
    }
    function check() {
      withCurrent(info => {
        const graph = options.getGraph();
        const result = task === 'matrix'
          ? api().checkMatrix(graph.nodes, graph.edges, {graphKey: boundKey, values})
          : api().checkLists(graph.nodes, graph.edges, {graphKey: boundKey, rows});
        if (!result.valid) feedback = {outcome: 'wrong', text: '答案与当前图的格式或版本不一致，请重置后重新填写。'};
        else if (result.correct) feedback = {outcome: 'correct', text: `本次${task === 'matrix' ? '矩阵' : '邻接表'}填写与当前图全部对应；这不是课程完成记录。`};
        else {
          const messages = [];
          if (!result.complete) messages.push(task === 'matrix' ? `还有 ${result.unanswered.length} 项未填` : `还有 ${result.unanswered.length} 行未确认`);
          if (result.mismatches.length) {
            messages.push(task === 'matrix' ? `${result.mismatches.length} 项不符：` + result.mismatches.slice(0, 6).map(item => `${label(item.rowId)} 行 ${label(item.columnId)} 列应为 ${item.expected}`).join('；')
              : result.mismatches.map(item => `${label(item.id)} 行${item.missing.length ? '缺少：' + labels(item.missing) : '无遗漏'}，${item.extra.length ? '多选：' + labels(item.extra) : '无多选'}`).join('；'));
          }
          feedback = {outcome: result.complete ? 'wrong' : 'incomplete', text: messages.join('；') + '。'};
        }
        showFeedback(info);
      });
    }
    function changeEdge() {
      withCurrent(info => {
        const graph = options.getGraph(), change = api().toggle(graph.nodes, graph.edges, pair[0], pair[1]);
        if (!change.valid) { feedback = {outcome: 'wrong', text: '请选择两个不同的当前顶点；图尚未改变。'}; showFeedback(info); return; }
        options.editEdge(pair[0], pair[1], change.operation);
        const current = sync().info;
        if (!current.valid || current.graphKey !== change.after.graphKey) {
          invalidate('改图未完成，请重新载入示例。'); mount(host); return;
        }
        lastChange = change; revealed = true;
        feedback = {outcome: 'idle', text: '当前图已改变，旧答案已清空；参考表示已展开，请填写后再核验。'};
        mount(host); options.redraw(); focus('adjToggleEdge');
      });
    }
    function mount(target) {
      if (!target) return;
      host = target;
      const {info} = sync();
      const examples = [['triangle-isolate', '三角形与孤立点'], ['diamond', '四点菱形'], ['chain', '五点链'], ['single', '单个顶点'], ['empty', '没有顶点']];
      const exampleSelect = element('select', {id: 'adjExample'}, examples.map(([value, name]) => element('option', {value, selected: example === value}, name)));
      exampleSelect.addEventListener('change', () => { example = exampleSelect.value; });
      const taskSelect = element('select', {id: 'adjTask'}, [['matrix', '填写零一矩阵'], ['lists', '填写邻接表']].map(([value, name]) => element('option', {value, selected: task === value}, name)));
      taskSelect.addEventListener('change', () => {
        task = taskSelect.value; resetAnswers(sync().info, '已切换填写任务，答案已清空；请主动填写后核验。'); mount(host); focus('adjTask');
      });
      host.replaceChildren(
        element('div', {class: 'prop-card'}, element('div', {class: 'prop-title'}, '同一图的两种表示'),
          '行点到列点有边填 1，无边填 0。无向边在两方向各记一次，对角线为 0；孤立点保留空邻居和全零行列。填写先限 1—5 点。'),
        element('label', {for: 'adjExample'}, '选择示例（载入会替换当前图）'), exampleSelect,
        element('div', {class: 'adj-controls'}, button('adjLoad', '载入示例', () => {
          options.loadExample(example); invalidate('已载入新图，旧答案已清除；请填写当前图。'); mount(host); options.redraw(); focus('adjLoad');
        })),
        element('label', {for: 'adjTask'}, '本次填写任务'), taskSelect,
        element('p', {id: 'adjOrder'}, info.valid ? `顶点顺序：${labels(info.ids)}。` : '顶点顺序尚不可核验。'),
        element('p', {id: 'adjEdges', hidden: !info.valid || info.ids.length > 5}, info.valid ? `当前边：${info.edges.map(([a, b]) => `${label(a)}—${label(b)}`).join('、') || '空集'}；每条无向边只列一次。` : ''),
        element('p', {id: 'adjStatus', role: 'status', 'aria-live': 'polite'}),
      );
      if (ready(info)) host.append(element('p', {class: 'adj-help'}, task === 'matrix'
        ? '每格从 ? 开始；点击依次填 0、1，再回到未填写。包括对角线在内，全部填写后核验。矩阵较宽时可左右滚动查看列。'
        : '逐行选择邻居后点击“确认本行”。不选任何点再确认，才表示空集；更改选择后须重新确认。'), task === 'matrix' ? matrixTable(info, true) : listPractice(info));
      host.append(element('div', {class: 'adj-controls'},
        button('adjCheck', '核验当前填写', check, !ready(info)),
        button('adjReset', '清空填写', () => { resetAnswers(sync().info, '答案已清空；请主动填写后核验。'); mount(host); focus('adjReset'); }, !ready(info)),
        button('adjReveal', revealed ? '收起参考表示' : '查看参考表示', () => withCurrent(current => {
          revealed = !revealed; host.querySelector('#adjReference').hidden = !revealed;
          host.querySelector('#adjReveal').textContent = revealed ? '收起参考表示' : '查看参考表示';
          feedback = {outcome: 'idle', text: revealed ? '已显示参考表示，不会替你填写或记录完成。' : '参考表示已收起；请主动填写后核验。'}; showFeedback(current);
        }), !ready(info))));
      if (ready(info)) {
        host.append(element('section', {id: 'adjReference', hidden: !revealed}, element('h4', {}, '参考表示（不会替填或记完成）'), matrixTable(info, false),
          element('ul', {id: 'adjReferenceLists'}, info.lists.map(row => element('li', {}, `${label(row.id)}：${labels(row.neighbors)}`)))));
        const endpoints = pair.map((id, index) => {
          const select = element('select', {id: index === 0 ? 'adjEdgeA' : 'adjEdgeB'}, info.ids.map(value => element('option', {value, selected: id === value}, label(value))));
          select.addEventListener('change', () => { pair[index] = Number(select.value); });
          return element('label', {}, index === 0 ? '端点一' : '端点二', select);
        });
        host.append(element('h4', {}, '观察一条边的变化'), element('p', {}, '选择两个不同顶点：原来无边则加入，原来有边则删除。会改变当前图并清空旧填写。'),
          element('div', {class: 'adj-endpoints'}, endpoints), button('adjToggleEdge', '加或删这一条边', changeEdge, info.ids.length < 2));
      }
      const details = element('p', {id: 'adjEdgeDetails'});
      if (lastChange) {
        const [a, b] = lastChange.pair, verb = lastChange.operation === 'add' ? '加入' : '删除';
        details.textContent = `${label(a)}—${label(b)} 已${verb}。` + lastChange.changedCells.map(cell => `矩阵 ${label(cell.rowId)} 行 ${label(cell.columnId)} 列 ${cell.before}→${cell.after}`).join('；')
          + `；${label(a)} 的邻居${verb} ${label(b)}，${label(b)} 的邻居${verb} ${label(a)}。边数 ${lastChange.before.edgeCount}→${lastChange.after.edgeCount}；邻接记录 ${lastChange.before.adjacencyEntries}→${lastChange.after.adjacencyEntries}。`;
      }
      host.append(details, element('div', {class: 'prop-card'}, element('div', {class: 'prop-title'}, '范围与来源'),
        '仅无向简单图的边存在性，忽略权重。示意邻接表不等于链式存储实现；本片不论证运行时间或内存成本，也不求加权最短路。本模式不写课程完成记录。依据：',
        element('a', {href: 'https://opendsa-server.cs.vt.edu/ODSA/Books/pubbook/odsa-all-0013bb43-a12f-4ab3-9b86-73b317f1e37e/fall-2024/Public_OpenDSA_F24/html/GraphIntro.html#graph-representations', target: '_blank', rel: 'noopener'}, 'OpenDSA 19.1.1.1'), ' 与 ',
        element('a', {href: 'https://opendsa-server.cs.vt.edu/ODSA/Books/pubbook/odsa-all-0013bb43-a12f-4ab3-9b86-73b317f1e37e/fall-2024/Public_OpenDSA_F24/html/GraphImpl.html', target: '_blank', rel: 'noopener'}, '19.2')));
      showFeedback(info);
    }
    function refresh() {
      const {info, changed} = sync();
      if (changed && host?.querySelector('#adjStatus')) mount(host);
      else showFeedback(info);
    }
    return {mount, refresh, invalidate, info: facts};
  }
  root.GraphAdjacencyPanel = {create};
})(typeof globalThis !== 'undefined' ? globalThis : this);
