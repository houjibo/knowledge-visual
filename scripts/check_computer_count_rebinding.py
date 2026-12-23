"""Verify count-only browser assertion changes against prior evidence hashes."""
import hashlib
import json
import re
from check_measurement_catalog_history import previous_count as before_measurement_count

RECORD = 'docs/assessments/computer-count-test-rebinding-2026-12-15.json'
DISCRETE_PAGE = 'math/uni/discrete-math.html'
DISCRETE_PRIOR = '0d02c29f1b858a95de6e052823eec1bb0154a4a210057937ff14527baedbb61b'
DISCRETE_REBIND = 'docs/assessments/university-graph-mode-control-accessibility-2026-12-22.json'
DISCRETE_AUTHORING_REBIND = 'docs/assessments/university-graph-authoring-control-accessibility-2026-12-22.json'
DISCRETE_KEYBOARD_REBIND = 'docs/assessments/university-graph-keyboard-authoring-controls-2026-12-23.json'


def previous_discrete_mode_controls_page(raw):
    text = raw.decode('utf-8')
    replacements = [
        ('<div class="tabs" role="group" aria-label="图论互动模式">', '<div class="tabs">'),
        ('<button type="button" class="tab active" data-mode="explore" aria-pressed="true">🖱️ 自由建图</button>', '<div class="tab active" data-mode="explore">🖱️ 自由建图</div>'),
        ('<button type="button" class="tab" data-mode="euler" aria-pressed="false">🔗 欧拉路径</button>', '<button type="button" class="tab" data-mode="euler">🔗 欧拉路径</button>'),
        ('<button type="button" class="tab" data-mode="hamilton" aria-pressed="false">🔄 哈密顿回路</button>', '<button type="button" class="tab" data-mode="hamilton">🔄 哈密顿回路</button>'),
        ('<button type="button" class="tab" data-mode="tree" aria-pressed="false">🌲 树与生成树</button>', '<button type="button" class="tab" data-mode="tree">🌲 树与生成树</button>'),
        ('<button type="button" class="tab" data-mode="adjacency" aria-pressed="false">▦ 图的表示</button>', '<button type="button" class="tab" data-mode="adjacency">▦ 图的表示</button>'),
        ('<button type="button" class="tab" data-mode="bfs" aria-pressed="false">🔍 遍历算法</button>', '<button type="button" class="tab" data-mode="bfs">🔍 遍历算法</button>'),
        ('<button type="button" class="tab" data-mode="quiz" aria-pressed="false">🎯 互动练习</button>', '<button type="button" class="tab" data-mode="quiz">🎯 互动练习</button>'),
        ("""    document.querySelectorAll('.tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-pressed', 'false');
    });
    tab.classList.add('active');
    tab.setAttribute('aria-pressed', 'true');""", """    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');"""),
    ]
    for current, previous in replacements:
        assert text.count(current) == 1, 'discrete mode-control rebind boundary changed'
        text = text.replace(current, previous, 1)
    return text.encode('utf-8')


def previous_graph_authoring_controls_page(raw):
    text = raw.decode('utf-8')
    replacements = [
        ('  .graph-control-group { display: flex; flex-wrap: wrap; gap: 4px; }\n', ''),
        ('  .graph-control-group .mode-btn { min-height: 44px; margin: 0; color: inherit; font-family: inherit; }\n', ''),
        ('  .graph-control-group .mode-btn:focus-visible { outline: 3px solid #fbbf24; outline-offset: 3px; }\n', ''),
        ('  .graph-basics summary { min-height: 44px; padding: 10px 0; cursor: pointer; font-weight: 600; color: #c4b5fd; }\n', ''),
        ('  .graph-basics summary:focus-visible { outline: 3px solid #fbbf24; outline-offset: 3px; }\n', ''),
        ('  .graph-basics-content { padding: 8px 0 2px; }\n', ''),
        ('''        <div class="graph-control-group" role="group" aria-label="建图操作" style="margin:10px 0">
          <button type="button" class="mode-btn ${exploreMode==='add'?'active':''}" data-em="add" aria-pressed="${exploreMode==='add'}">➕ 添加节点</button>
          <button type="button" class="mode-btn ${exploreMode==='link'?'active':''}" data-em="link" aria-pressed="${exploreMode==='link'}">🔗 连边</button>
          <button type="button" class="mode-btn ${exploreMode==='delete'?'active':''}" data-em="delete" aria-pressed="${exploreMode==='delete'}">🗑️ 删除</button>
          <button type="button" class="mode-btn ${exploreMode==='move'?'active':''}" data-em="move" aria-pressed="${exploreMode==='move'}">✋ 移动</button>
        </div>''', '''        <div style="display:flex;flex-wrap:wrap;gap:4px;margin:10px 0">
          <div class="mode-btn ${exploreMode==='add'?'active':''}" data-em="add">➕ 添加节点</div>
          <div class="mode-btn ${exploreMode==='link'?'active':''}" data-em="link">🔗 连边</div>
          <div class="mode-btn ${exploreMode==='delete'?'active':''}" data-em="delete">🗑️ 删除</div>
          <div class="mode-btn ${exploreMode==='move'?'active':''}" data-em="move">✋ 移动</div>
        </div>'''),
        ('''        <div class="graph-control-group" role="group" aria-label="选择预设图" style="margin:6px 0">
          <button type="button" class="mode-btn" data-preset="complete5">K₅ 完全图</button>
          <button type="button" class="mode-btn" data-preset="complete6">K₆ 完全图</button>
          <button type="button" class="mode-btn" data-preset="cycle6">C₆ 环</button>
          <button type="button" class="mode-btn" data-preset="petersen">Petersen图</button>
          <button type="button" class="mode-btn" data-preset="tree">树</button>
          <button type="button" class="mode-btn" data-preset="clear">🗑️ 清空</button>
        </div>''', '''        <div style="display:flex;flex-wrap:wrap;gap:4px;margin:6px 0">
          <div class="mode-btn" data-preset="complete5">K₅ 完全图</div>
          <div class="mode-btn" data-preset="complete6">K₆ 完全图</div>
          <div class="mode-btn" data-preset="cycle6">C₆ 环</div>
          <div class="mode-btn" data-preset="petersen">Petersen图</div>
          <div class="mode-btn" data-preset="tree">树</div>
          <div class="mode-btn" data-preset="clear">🗑️ 清空</div>
        </div>'''),
        ('''        <details class="prop-card graph-basics">
          <summary>图论基础（需要时展开）</summary>
          <div class="graph-basics-content">
            <b>节点度</b> = 与该节点相连的边数<br>
            <b>握手定理</b>：所有节点度数之和 = 2×边数<br>
            <b>完全图 Kₙ</b>：每对节点都有边，共 n(n-1)/2 条边
          </div>
        </details>''', '''        <div class="prop-card">
          <div class="prop-title">图论基础</div>
          <b>节点度</b> = 与该节点相连的边数<br>
          <b>握手定理</b>：所有节点度数之和 = 2×边数<br>
          <b>完全图 Kₙ</b>：每对节点都有边，共 n(n-1)/2 条边
        </div>'''),
        ('''      content.querySelectorAll('[data-em]').forEach(btn => {
        btn.addEventListener('click', event => {
          const {em} = event.currentTarget.dataset;
          const restoreFocus = event.currentTarget === document.activeElement;
          exploreMode = em;
          linkStart = null;
          updatePanel();
          draw();
          if (restoreFocus) document.querySelector(`[data-em="${em}"]`)?.focus();
        });
      });''', '''      content.querySelectorAll('[data-em]').forEach(btn => {
        btn.addEventListener('click', () => { exploreMode = btn.dataset.em; linkStart = null; updatePanel(); draw(); });
      });'''),
        ('''          const preset = btn.dataset.preset;
          const restoreFocus = btn === document.activeElement;
          switch (preset) {''', '''          switch (btn.dataset.preset) {'''),
        ('          if (restoreFocus) document.querySelector(`[data-preset="${preset}"]`)?.focus();\n', ''),
    ]
    for current, previous in replacements:
        assert text.count(current) == 1, 'graph authoring-control rebind boundary changed'
        text = text.replace(current, previous, 1)
    return text.encode('utf-8')


def check_discrete_mode_rebind(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    assert name == DISCRETE_PAGE, 'unexpected discrete page rebind'
    mode_record = json.loads(local_file(root, DISCRETE_REBIND).read_text(encoding='utf-8'))
    authoring_record = json.loads(local_file(root, DISCRETE_AUTHORING_REBIND).read_text(encoding='utf-8'))
    keyboard_record = json.loads(local_file(root, DISCRETE_KEYBOARD_REBIND).read_text(encoding='utf-8'))
    assert mode_record.get('kind') == 'university-graph-mode-control-accessibility-material-rebind', 'invalid discrete rebind kind'
    assert authoring_record.get('kind') == 'university-graph-authoring-control-accessibility-material-rebind', 'invalid graph authoring rebind kind'
    assert keyboard_record.get('kind') == 'university-graph-keyboard-authoring-controls-material-rebind', 'invalid graph keyboard rebind kind'
    current_page = local_file(root, name).read_bytes()
    assert mode_record.get('previous_page_sha256') == DISCRETE_PRIOR, 'discrete mode rebind history changed'
    assert authoring_record.get('previous_page_sha256') == mode_record.get('current_page_sha256'), 'graph authoring rebind history changed'
    assert keyboard_record.get('previous_page_sha256') == authoring_record.get('current_page_sha256'), 'graph keyboard rebind history changed'
    chain_hashes = {
        mode_record.get('previous_page_sha256'), mode_record.get('current_page_sha256'),
        authoring_record.get('previous_page_sha256'), authoring_record.get('current_page_sha256'),
        keyboard_record.get('previous_page_sha256'), keyboard_record.get('current_page_sha256'),
    }
    assert previous_hash in chain_hashes, 'discrete snapshot is not in reviewed material chain; re-audit'
    assert hashlib.sha256(current_page).hexdigest() == keyboard_record.get('current_page_sha256'), 'discrete page changed beyond reviewed rebind'
    prior_test_rebinds = {entry.get('path'): entry for entry in keyboard_record.get('prior_test_rebinds', [])}
    for record, expected_kind, expected_test in [
        (mode_record, 'university-graph-mode-control-accessibility-material-rebind', 'tests/browser/university-graph-mode-control-accessibility.spec.js'),
        (authoring_record, 'university-graph-authoring-control-accessibility-material-rebind', 'tests/browser/university-graph-authoring-control-accessibility.spec.js'),
        (keyboard_record, 'university-graph-keyboard-authoring-controls-material-rebind', 'tests/browser/university-graph-keyboard-authoring-controls.spec.js'),
    ]:
        assert record.get('kind') == expected_kind, 'invalid discrete rebind kind'
        test_name = record.get('browser_test')
        assert test_name == expected_test, 'discrete browser test scope changed'
        current_test_hash = hashlib.sha256(local_file(root, test_name).read_bytes()).hexdigest()
        if test_name == 'tests/browser/university-graph-authoring-control-accessibility.spec.js':
            rebound_test = prior_test_rebinds.get(test_name)
            assert rebound_test and rebound_test.get('previous_sha256') == record.get('browser_test_sha256'), 'graph authoring test history changed'
            assert rebound_test.get('current_sha256') == current_test_hash, 'graph authoring test changed beyond the keyboard disclosure adjustment'
        else:
            assert current_test_hash == record.get('browser_test_sha256'), 'discrete browser test changed'
        browser = record.get('browser', {})
        assert test_name in browser.get('test_files', []) and browser.get('projects') == ['desktop', 'mobile'], 'discrete browser scope incomplete'
        assert type(browser.get('passed')) is int and browser['passed'] > 0 and browser.get('unexpected') == browser.get('flaky') == 0, 'discrete browser result failed'
        skips = browser.get('configuration_skips')
        assert isinstance(skips, list) and len(skips) == browser.get('configuration_skipped'), 'discrete browser skip list incomplete'
        if test_name == 'tests/browser/university-graph-mode-control-accessibility.spec.js':
            assert browser.get('configuration_skipped') == 10, 'discrete browser skip scope changed'
            assert all(skip.get('file') in browser['test_files'] and skip.get('project') == 'mobile' and skip.get('reason') == '发布包单次桌面检查' for skip in skips), 'unexpected discrete browser skip'
        else:
            assert not skips and browser.get('configuration_skipped') == 0, 'unexpected graph authoring browser skip'
        visual = record.get('visual', {})
        assert visual.get('actually_viewed') is True and visual.get('viewport_width') == 320, 'discrete visual review missing'
        image = local_file(root, visual.get('image', ''))
        assert hashlib.sha256(image.read_bytes()).hexdigest() == visual.get('image_sha256'), 'discrete visual review changed'
        assert record.get('course_mapping_status_changed') is False and record.get('course_coverage_claim_added') is False and record.get('learner_attainment_claim_added') is False, 'discrete rebind expanded course claims'
    for path, entry in prior_test_rebinds.items():
        assert path == 'tests/browser/university-graph-authoring-control-accessibility.spec.js', 'unexpected prior graph test rebind'
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == entry.get('current_sha256'), 'prior graph test changed beyond the recorded rebind'


def previous_bytes(name, current):
    lines = []
    for line in current.decode('utf-8').splitlines(keepends=True):
        if 'data-subject="computer"' in line:
            line = re.sub(r'(?<=/)34\b', '33', line)
            line = re.sub(r"('data-total'\s*,\s*')34(')", r'\g<1>33\2', line)
        if 'stage-progress' in line and name.startswith('tests/browser/primary-computer-'):
            line = re.sub(r'([0-9])/7\b', r'\1/6', line)
        lines.append(line)
    return ''.join(lines).encode('utf-8')


def check_rebound_material(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    from check_search_general_average_history import PAGE, PREVIOUS, previous_page
    if name == PAGE and previous_hash == PREVIOUS:
        previous_page(local_file(root, name).read_bytes())
        return
    if name == DISCRETE_PAGE:
        check_discrete_mode_rebind(root, name, previous_hash)
        return
    record = json.loads(local_file(root, RECORD).read_text(encoding='utf-8'))
    assert record['kind'] == 'count-only-browser-assertion-rebinding'
    from check_generative_catalog_history import AI_COUNT_TESTS, before_ai_count
    if name in AI_COUNT_TESTS:
        raw = before_ai_count(name, local_file(root, name).read_bytes())
        if hashlib.sha256(raw).hexdigest() == previous_hash:
            return
    entry = record['files'].get(name)
    assert entry and name.startswith('tests/browser/') and name.endswith('.spec.js'), 'learning evidence changed; re-audit ' + name
    assert entry['previous_sha256'] == previous_hash, 'prior evidence hash changed'
    raw = before_measurement_count(name,local_file(root, name).read_bytes())
    if name in AI_COUNT_TESTS:
        from check_agent_catalog_history import previous_count
        raw = previous_count(name, raw)
    assert hashlib.sha256(raw).hexdigest() == entry['current_sha256'], 'current test hash changed'
    assert hashlib.sha256(previous_bytes(name, raw)).hexdigest() == previous_hash, 'test changed beyond count assertions'


def check_rebound_runtime(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    from check_search_general_average_history import PAGE, PREVIOUS, previous_page
    if name == PAGE and previous_hash == PREVIOUS:
        previous_page(local_file(root, name).read_bytes())
        return
    record = json.loads(local_file(root, RECORD).read_text(encoding='utf-8'))
    entry = record['runtime_files'].get(name)
    assert entry and name in {'index.html', 'assets/topic-catalog.js'}, 'reaudit runtime changed; re-audit ' + name
    assert entry['previous_sha256'] == previous_hash, 'reaudit runtime changed; re-audit ' + name
    raw = local_file(root, name).read_bytes()
    if name == 'index.html':
        from check_generative_catalog_history import before_ai_count
        raw = before_ai_count(name, raw)
    if name == 'assets/topic-catalog.js':
        from check_generative_catalog_history import previous_catalog
        raw = previous_catalog(raw)
    assert hashlib.sha256(raw).hexdigest() == entry['current_sha256'], 'reaudit runtime changed; re-audit ' + name
    text = raw.decode('utf-8')
    if name == 'index.html':
        before = '33 个知识点</span>\n      <div class="subject-progress" data-subject="computer" data-total="33">'
        after = '34 个知识点</span>\n      <div class="subject-progress" data-subject="computer" data-total="34">'
        assert text.count(after) == 1, 'reaudit runtime changed; re-audit ' + name
        prior = text.replace(after, before)
    else:
        prefix = 'window.KV_TOPIC_CATALOG = '
        start = text.index(prefix) + len(prefix)
        end = text.rindex(';')
        rows = json.loads(text[start:end])
        assert sum(row['path'] == 'computer/primary/encoding-rules.html' for row in rows) == 1, 'reaudit runtime changed; re-audit ' + name
        rows = [row for row in rows if row['path'] != 'computer/primary/encoding-rules.html']
        prior = text[:start] + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + text[end:]
    assert hashlib.sha256(prior.encode('utf-8')).hexdigest() == previous_hash, 'reaudit runtime changed beyond reviewed addition; re-audit ' + name
