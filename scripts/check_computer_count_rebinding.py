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
SEARCH_COST_DISCLOSURE_PATH = 'computer/uni/assets/search-cost.js'
SEARCH_COST_DISCLOSURE_PRIOR = 'c467c4c76696c4a28691d4d28338863502e6d94e105b9446b273536960c3984d'
SEARCH_COST_DISCLOSURE_REBIND = 'docs/assessments/university-search-cost-progressive-disclosure-rebind-2026-12-30.json'
GCD_DISCLOSURE_PATH = 'computer/high/assets/gcd-algorithm.js'
GCD_DISCLOSURE_PRIOR = 'd4d1e097869ab7faddaa7b5849328a59d16d65fa05cb3b0481f7bb928873a17c'
GCD_DISCLOSURE_REBIND = 'docs/assessments/high-gcd-progressive-disclosure-rebind-2026-12-30.json'
FLOWCHART_DISCLOSURE_PATH = 'computer/high/algorithm-flowchart.html'
FLOWCHART_DISCLOSURE_PRIOR = 'ee0c3572be6eb621f5ea5f55293c407658c12fab454b881fdd0d20a6a0f02d46'
FLOWCHART_CONTROLLER_PATH = 'computer/high/assets/algorithm-flowchart.js'
FLOWCHART_CONTROLLER_PRIOR = 'ad519bd5fbfc4afffb9f1417f25130a8211e97c2475483fd08d92427f3d93416'
FLOWCHART_DISCLOSURE_REBIND = 'docs/assessments/high-algorithm-flowchart-progressive-learning-rebind-2026-12-31.json'
SEARCH_STRATEGIES_DISCLOSURE_PATH = 'computer/high/search-strategies.html'
SEARCH_STRATEGIES_DISCLOSURE_PRIOR = '49e8db3085548ce3c388ae27346f662ba2c6263333a5b0890006fb8ef31ded5c'
SEARCH_STRATEGIES_CONTROLLER_PATH = 'computer/high/assets/search-strategies.js'
SEARCH_STRATEGIES_CONTROLLER_PRIOR = 'ac63b8e39958fba1c231b6d17b897025df6abb59b1706f57a540f5ad56f4a234'
SEARCH_STRATEGIES_MODEL_PATH = 'computer/high/assets/search-strategies-model.js'
SEARCH_STRATEGIES_MODEL_SHA256 = 'dd47476988642398ebceeb33be1f9a74d14a55c288260a4de460f466daf90ed7'
SEARCH_STRATEGIES_DISCLOSURE_CURRENT = {
    SEARCH_STRATEGIES_DISCLOSURE_PATH: 'b457d5becd82d83ee54068959d8dfb29e04d96105b60ce46a37fa347dbf32eae',
    SEARCH_STRATEGIES_CONTROLLER_PATH: 'b2f1ed5c67718fbb16e87985a1de46754791edc13129c44982a1426d57a0213e',
}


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


def check_search_cost_disclosure_rebind(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    assert name == SEARCH_COST_DISCLOSURE_PATH and previous_hash == SEARCH_COST_DISCLOSURE_PRIOR, 'unexpected search-cost UI material history'
    record = json.loads(local_file(root, SEARCH_COST_DISCLOSURE_REBIND).read_text(encoding='utf-8'))
    assert record.get('kind') == 'university-search-cost-progressive-disclosure-ui-rebind', 'invalid search-cost UI rebind kind'
    assert record.get('path') == name and record.get('previous_sha256') == previous_hash, 'search-cost UI prior material changed'
    assert hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() == record.get('current_sha256'), 'search-cost UI material changed beyond reviewed bytes'
    assert record.get('course_mapping_status_changed') is False and record.get('course_coverage_claim_added') is False and record.get('learner_attainment_claim_added') is False, 'search-cost UI rebind expanded course claims'
    unchanged = record.get('unchanged_files', {})
    assert set(unchanged) == {'computer/uni/search-cost.html', 'computer/uni/assets/search-cost-model.js'}, 'search-cost UI unchanged-material scope changed'
    for path, checksum in unchanged.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'search-cost algorithm or page source changed'

    browser = record.get('browser', {})
    tests = browser.get('test_files')
    expected_tests = {'tests/browser/university-search-cost-analysis.spec.js', 'tests/browser/university-search-cost-disclosure.spec.js'}
    assert isinstance(tests, list) and len(tests) == len(set(tests)) and set(tests) == expected_tests, 'search-cost browser test scope changed'
    hashes = browser.get('test_sha256')
    assert isinstance(hashes, dict) and set(hashes) == expected_tests, 'search-cost browser test hash scope changed'
    for path, checksum in hashes.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'search-cost browser test changed'
    assert browser.get('projects') == ['desktop', 'mobile'] and browser.get('expected') == 38 and browser.get('skipped') == 2, 'search-cost browser result count changed'
    assert browser.get('unexpected') == browser.get('flaky') == 0, 'search-cost browser result failed'
    assert re.fullmatch(r'[0-9a-f]{64}', browser.get('raw_report_sha256', '')), 'search-cost browser report identity missing'
    skips = browser.get('configuration_skips')
    assert isinstance(skips, list) and len(skips) == browser.get('skipped'), 'search-cost browser skips incomplete'
    skip_keys = {(row.get('file'), row.get('title'), row.get('project'), row.get('reason')) for row in skips}
    assert skip_keys == {
        ('tests/browser/university-search-cost-analysis.spec.js', 'built project subpath includes new assets and native search-cost task', 'mobile', '发布包单次桌面检查'),
        ('tests/browser/university-search-cost-disclosure.spec.js', 'missing model keeps all static algorithm explanations visible', 'mobile', '静态资源故障仅由桌面项目验证一次'),
    }, 'search-cost browser skip scope changed'

    visual = record.get('visual', {})
    image = local_file(root, visual.get('image', ''))
    assert visual.get('actually_viewed') is True and visual.get('viewport_width') == 320, 'search-cost visual review missing'
    assert hashlib.sha256(image.read_bytes()).hexdigest() == visual.get('image_sha256'), 'search-cost visual evidence changed'
    scan = record.get('scan', {})
    baseline_path, current_path = scan.get('baseline_path'), scan.get('path')
    baseline_bytes, current_bytes = local_file(root, baseline_path).read_bytes(), local_file(root, current_path).read_bytes()
    assert hashlib.sha256(baseline_bytes).hexdigest() == scan.get('baseline_sha256'), 'search-cost scan baseline changed'
    assert hashlib.sha256(current_bytes).hexdigest() == scan.get('sha256'), 'search-cost current scan changed'
    baseline, current = json.loads(baseline_bytes), json.loads(current_bytes)
    assert baseline.get('release', {}).get('site_files_modified') is True and current.get('release', {}).get('site_files_modified') is True, 'search-cost scan revisions changed'
    assert scan.get('topics') == 396 and scan.get('root_overflow_pages') == current.get('summary', {}).get('overflowPages') == 0
    assert scan.get('unmarked_custom_controls') == current.get('summary', {}).get('unmarkedDivs') == 0, 'search-cost scan control scope changed'
    page = 'computer/uni/search-cost.html'
    old_row = next(row for row in baseline['rows'] if row['path'] == page)
    new_row = next(row for row in current['rows'] if row['path'] == page)
    for row, expected, label in [(old_row, scan.get('target_before', {}), 'before'), (new_row, scan.get('target_after', {}), 'after')]:
        assert {key: row[key] for key in ('chars', 'longest', 'height')} == expected, 'search-cost ' + label + ' scan result changed'


def check_gcd_disclosure_rebind(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    assert name == GCD_DISCLOSURE_PATH and previous_hash == GCD_DISCLOSURE_PRIOR, 'unexpected GCD UI material history'
    record = json.loads(local_file(root, GCD_DISCLOSURE_REBIND).read_text(encoding='utf-8'))
    assert record.get('kind') == 'high-gcd-progressive-disclosure-ui-rebind', 'invalid GCD UI rebind kind'
    assert record.get('path') == name and record.get('previous_sha256') == previous_hash, 'GCD UI prior material changed'
    assert hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() == record.get('current_sha256'), 'GCD UI material changed beyond reviewed bytes'
    unchanged = record.get('unchanged_files', {})
    assert set(unchanged) == {'computer/high/gcd-algorithm.html', 'computer/high/assets/gcd-algorithm-model.js', 'tests/gcd-algorithm-model.test.js'}, 'GCD algorithm material scope changed'
    for path, checksum in unchanged.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'GCD algorithm source changed'
    assert record.get('curriculum_mapping_status_changed') is False and record.get('course_coverage_claim_added') is False and record.get('learner_attainment_claim_added') is False, 'GCD UI rebind expanded course claims'

    browser = record.get('browser', {})
    tests = browser.get('test_files')
    expected_tests = {'tests/browser/high-gcd-algorithm.spec.js', 'tests/browser/high-gcd-progressive-disclosure.spec.js'}
    assert isinstance(tests, list) and len(tests) == len(set(tests)) and set(tests) == expected_tests, 'GCD browser test scope changed'
    hashes = browser.get('test_sha256')
    assert isinstance(hashes, dict) and set(hashes) == expected_tests, 'GCD browser test hash scope changed'
    for path, checksum in hashes.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'GCD browser test changed'
    assert browser.get('projects') == ['desktop', 'mobile'] and browser.get('expected') == 14 and browser.get('skipped') == 0, 'GCD browser result count changed'
    assert browser.get('unexpected') == browser.get('flaky') == 0, 'GCD browser result failed'
    assert re.fullmatch(r'[0-9a-f]{64}', browser.get('raw_report_sha256', '')), 'GCD browser report identity missing'

    visual = record.get('visual', {})
    image = local_file(root, visual.get('image', ''))
    assert visual.get('actually_viewed') is True and visual.get('viewport_width') == 320, 'GCD visual review missing'
    assert hashlib.sha256(image.read_bytes()).hexdigest() == visual.get('image_sha256'), 'GCD visual evidence changed'
    scan = record.get('scan', {})
    baseline_path, current_path = scan.get('baseline_path'), scan.get('path')
    baseline_bytes, current_bytes = local_file(root, baseline_path).read_bytes(), local_file(root, current_path).read_bytes()
    assert hashlib.sha256(baseline_bytes).hexdigest() == scan.get('baseline_sha256'), 'GCD scan baseline changed'
    assert hashlib.sha256(current_bytes).hexdigest() == scan.get('sha256'), 'GCD current scan changed'
    baseline, current = json.loads(baseline_bytes), json.loads(current_bytes)
    assert baseline.get('release', {}).get('site_files_modified') is True and current.get('release', {}).get('site_files_modified') is True, 'GCD scan revisions changed'
    assert scan.get('topics') == 396 and scan.get('root_overflow_pages') == current.get('summary', {}).get('overflowPages') == 0, 'GCD scan page scope changed'
    page = 'computer/high/gcd-algorithm.html'
    old_row = next(row for row in baseline['rows'] if row['path'] == page)
    new_row = next(row for row in current['rows'] if row['path'] == page)
    for row, expected, label in [(old_row, scan.get('target_before', {}), 'before'), (new_row, scan.get('target_after', {}), 'after')]:
        assert {key: row[key] for key in ('chars', 'longest', 'height')} == expected, 'GCD ' + label + ' scan result changed'


def check_flowchart_disclosure_rebind(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    prior_hashes = {FLOWCHART_DISCLOSURE_PATH: FLOWCHART_DISCLOSURE_PRIOR, FLOWCHART_CONTROLLER_PATH: FLOWCHART_CONTROLLER_PRIOR}
    assert prior_hashes.get(name) == previous_hash, 'unexpected flowchart UI material history'
    record = json.loads(local_file(root, FLOWCHART_DISCLOSURE_REBIND).read_text(encoding='utf-8'))
    assert record.get('kind') == 'high-algorithm-flowchart-progressive-learning-ui-rebind', 'invalid flowchart UI rebind kind'
    assert record.get('path') == FLOWCHART_DISCLOSURE_PATH, 'flowchart target path changed'
    assert record.get('previous_sha256') == FLOWCHART_DISCLOSURE_PRIOR and record.get('previous_controller_sha256') == FLOWCHART_CONTROLLER_PRIOR, 'flowchart prior material changed'
    assert hashlib.sha256(local_file(root, FLOWCHART_DISCLOSURE_PATH).read_bytes()).hexdigest() == record.get('current_sha256'), 'flowchart page changed beyond reviewed bytes'
    changed = record.get('changed_files', {})
    assert set(changed) == {FLOWCHART_DISCLOSURE_PATH, FLOWCHART_CONTROLLER_PATH}, 'flowchart UI change scope changed'
    for path, checksum in changed.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'flowchart UI resource changed beyond reviewed bytes'
    unchanged = record.get('unchanged_files', {})
    assert set(unchanged) == {'computer/high/assets/algorithm-flowchart-model.js', 'tests/high-algorithm-flowchart-model.test.js'}, 'flowchart algorithm scope changed'
    for path, checksum in unchanged.items():
        assert hashlib.sha256(local_file(root, path).read_bytes()).hexdigest() == checksum, 'flowchart algorithm or model test changed'
    assert record.get('curriculum_mapping_status_changed') is False and record.get('course_coverage_claim_added') is False and record.get('learner_attainment_claim_added') is False, 'flowchart UI rebind expanded curriculum claims'

    browser = record.get('browser', {})
    test_path = 'tests/browser/high-algorithm-flowchart.spec.js'
    assert browser.get('test_files') == [test_path], 'flowchart browser test scope changed'
    assert browser.get('test_sha256') == {test_path: hashlib.sha256(local_file(root, test_path).read_bytes()).hexdigest()}, 'flowchart browser test changed beyond reviewed assertions'
    assert browser.get('projects') == ['desktop', 'mobile'] and browser.get('expected') == 14 and browser.get('skipped') == 0, 'flowchart browser result changed'
    assert browser.get('unexpected') == browser.get('flaky') == 0, 'flowchart browser run failed'
    assert re.fullmatch(r'[0-9a-f]{64}', browser.get('raw_report_sha256', '')), 'flowchart browser report identity missing'

    visual = record.get('visual', {})
    image = local_file(root, visual.get('image', '')).read_bytes()
    assert visual.get('actually_viewed') is True and visual.get('viewport_width') == 320, 'flowchart visual review missing'
    assert hashlib.sha256(image).hexdigest() == visual.get('image_sha256') and image[:8] == bytes.fromhex('89504e470d0a1a0a'), 'flowchart visual evidence changed'

    scan = record.get('scan', {})
    baseline_bytes = local_file(root, scan.get('baseline_path', '')).read_bytes()
    current_bytes = local_file(root, scan.get('path', '')).read_bytes()
    assert hashlib.sha256(baseline_bytes).hexdigest() == scan.get('baseline_sha256'), 'flowchart scan baseline changed'
    assert hashlib.sha256(current_bytes).hexdigest() == scan.get('sha256'), 'flowchart scan result changed'
    baseline, current = json.loads(baseline_bytes), json.loads(current_bytes)
    assert baseline.get('release', {}).get('site_files_modified') is True and current.get('release', {}).get('site_files_modified') is True, 'flowchart scan revisions changed'
    assert scan.get('topics') == current.get('summary', {}).get('topics') == 396, 'flowchart scan page scope changed'
    assert scan.get('root_overflow_pages') == current.get('summary', {}).get('overflowPages') == 0, 'flowchart scan overflow changed'
    assert scan.get('unmarked_custom_controls') == current.get('summary', {}).get('unmarkedDivs') == 0, 'flowchart scan control scope changed'
    page = FLOWCHART_DISCLOSURE_PATH
    old_row = next(row for row in baseline['rows'] if row['path'] == page)
    new_row = next(row for row in current['rows'] if row['path'] == page)
    for row, expected, label in [(old_row, scan.get('target_before', {}), 'before'), (new_row, scan.get('target_after', {}), 'after')]:
        assert {key: row[key] for key in ('chars', 'longest', 'height')} == expected, 'flowchart ' + label + ' scan result changed'
    publication = record.get('publication', {})
    assert re.fullmatch(r'[0-9a-f]{40}', publication.get('revision', '')), 'flowchart public revision missing'
    assert publication.get('successful_jobs') == 7 and publication.get('site_files_modified') is False and publication.get('public_manifest_verified') is True, 'flowchart deployment result changed'
    public_hashes = publication.get('resource_sha256', {})
    assert publication.get('matching_public_resources') == 3 and set(public_hashes) == {FLOWCHART_DISCLOSURE_PATH, FLOWCHART_CONTROLLER_PATH, 'computer/high/assets/algorithm-flowchart-model.js'}, 'flowchart public resource scope changed'
    for path, checksum in public_hashes.items():
        assert checksum == hashlib.sha256(local_file(root, path).read_bytes()).hexdigest(), 'flowchart public resource hash changed'
    assert publication.get('actions_url', '').endswith('/actions/runs/52794236918'), 'flowchart Actions identity changed'


def previous_search_strategies_disclosure_material(name, raw):
    text = raw.decode('utf-8')
    if name == SEARCH_STRATEGIES_DISCLOSURE_PATH:
        additions = [
            '    .task-prompt { margin: 8px 0; font-size: 1.1rem; font-weight: 700; }\n',
            '    .condition-summary { display: inline-block; margin: 0 0 12px; padding: 5px 10px; border-radius: 999px; background: #eef2fb; color: #303d55; font-weight: 700; }\n',
            '    #settings-details { margin-top: 14px; padding-top: 10px; border-top: 1px solid #d6dfed; }\n',
            '    #settings-details[open] > .settings { margin-top: 12px; }\n',
            '    #settings-details > summary, #challenge-details > summary { min-height: 44px; padding: 9px 2px; }\n',
            '    #settings-details .button-row { margin-bottom: 2px; }\n',
        ]
        for addition in additions:
            assert text.count(addition) == 1, 'search-strategies disclosure style boundary changed'
            text = text.replace(addition, '', 1)
        start = text.index('      <header class="hero">')
        end = text.index('      <section class="panel" aria-labelledby="workspace-title">', start)
        original = '''      <header class="hero"><p class="eyebrow">高中计算机 · 算法与效率</p><h1>查找策略对照实验室</h1><p>相同数据、相同目标，两种查找各走一步。顺序查找从左往右；二分查找先看中间，再按比较结果排除不可能的一半。</p></header>
      <section class="panel" aria-labelledby="settings-title"><h2 id="settings-title">设计一次查找</h2>
        <div class="settings">
          <label for="size-select">数据项数量<select id="size-select"><option value="15">15 项</option><option value="7">7 项</option></select></label>
          <label for="order-select">数据顺序<select id="order-select"><option value="sorted">已按从小到大排列</option><option value="shuffled">乱序排列</option></select></label>
          <label for="target-select">查找目标<select id="target-select"><option value="near">靠后：14</option><option value="front">首位：1</option><option value="missing">未出现：16</option></select></label>
          <label for="prediction-select">预测比较次数较少的是<select id="prediction-select"><option value="">先作预测</option><option value="linear">顺序查找</option><option value="binary">二分查找</option><option value="tie">一样多</option></select></label>
        </div>
        <p id="setting-note" class="note">两侧只统计与数据项的比较，不计排序准备和设备运行时间。预测在两侧结束后揭晓。</p>
        <div class="button-row"><button type="button" id="step-button">两侧各查一步</button><button type="button" id="play-button" class="secondary">连续查找</button><button type="button" id="pause-button" class="secondary" disabled>暂停</button><button type="button" id="reset-button" class="secondary">重新查找</button><button type="button" id="example-button" class="secondary">恢复示例</button></div>
        <p id="run-status" class="status-box" role="status" aria-live="polite">先预测，再逐步比较。</p>
      </section>
'''
        text = text[:start] + original + text[end:]
        current = '      <section class="panel" aria-labelledby="challenge-title"><details id="challenge-details"><summary id="challenge-summary" aria-live="polite" aria-atomic="true">对照挑战 · 0/5</summary><h2 id="challenge-title">完成五项挑战</h2><p>四组有序输入须各自预测正确并运行到两侧终点，再正确解释乱序前提。已完成项目会保留在本页会话中。</p><ul id="challenge-list" class="challenge-list"></ul><p id="progress-status" class="progress-panel">正在读取本机学习进度…</p><button type="button" id="retry-save" class="secondary" hidden>重试保存完成记录</button></details></section>'
        previous = '      <section class="panel" aria-labelledby="challenge-title"><h2 id="challenge-title">完成对照挑战</h2><p>四组有序输入须各自预测正确并运行到两侧终点；再用乱序输入正确解释二分的前提。已经完成的组别会在本页会话内保留。</p><ul id="challenge-list" class="challenge-list"></ul><p id="progress-status" class="progress-panel">正在读取本机学习进度…</p><button type="button" id="retry-save" class="secondary" hidden>重试保存完成记录</button></section>'
        assert text.count(current) == 1, 'search-strategies challenge disclosure boundary changed'
        text = text.replace(current, previous, 1)
    elif name == SEARCH_STRATEGIES_CONTROLLER_PATH:
        changes = [
            ('    pauseButton.hidden = timer === null;\n', ''),
            ('    const completed = Object.values(achieved).filter(Boolean).length;\n    const summary = get(\'challenge-summary\');\n    const summaryText = `对照挑战 · ${completed}/5 完成`;\n    if (summary.textContent !== summaryText) summary.textContent = summaryText;\n', ''),
            ('    const condition = get(\'condition-summary\');\n    const conditionText = `${state.size} 项 · ${shuffled ? \'乱序\' : \'已排序\'} · 查找 ${state.target}`;\n    if (condition.textContent !== conditionText) condition.textContent = conditionText;\n', ''),
        ]
        for current, previous in changes:
            assert text.count(current) == 1, 'search-strategies controller boundary changed'
            text = text.replace(current, previous, 1)
    else:
        raise AssertionError('unexpected search-strategies UI material')
    return text.encode('utf-8')


def check_search_strategies_disclosure_rebind(root, name, previous_hash):
    from check_reference_topic_evidence import local_file
    prior_hashes = {
        SEARCH_STRATEGIES_DISCLOSURE_PATH: SEARCH_STRATEGIES_DISCLOSURE_PRIOR,
        SEARCH_STRATEGIES_CONTROLLER_PATH: SEARCH_STRATEGIES_CONTROLLER_PRIOR,
    }
    assert prior_hashes.get(name) == previous_hash, 'unexpected search-strategies UI material history'
    raw = local_file(root, name).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == SEARCH_STRATEGIES_DISCLOSURE_CURRENT[name], 'search-strategies UI material changed beyond reviewed bytes'
    previous = previous_search_strategies_disclosure_material(name, raw)
    assert hashlib.sha256(previous).hexdigest() == previous_hash, 'search-strategies UI rebind failed to reconstruct prior material'
    model = local_file(root, SEARCH_STRATEGIES_MODEL_PATH).read_bytes()
    assert hashlib.sha256(model).hexdigest() == SEARCH_STRATEGIES_MODEL_SHA256, 'search-strategies model changed with UI rebind'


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
    if name == SEARCH_COST_DISCLOSURE_PATH and previous_hash == SEARCH_COST_DISCLOSURE_PRIOR:
        check_search_cost_disclosure_rebind(root, name, previous_hash)
        return
    if name == GCD_DISCLOSURE_PATH and previous_hash == GCD_DISCLOSURE_PRIOR:
        check_gcd_disclosure_rebind(root, name, previous_hash)
        return
    if name in {FLOWCHART_DISCLOSURE_PATH, FLOWCHART_CONTROLLER_PATH} and previous_hash == {FLOWCHART_DISCLOSURE_PATH: FLOWCHART_DISCLOSURE_PRIOR, FLOWCHART_CONTROLLER_PATH: FLOWCHART_CONTROLLER_PRIOR}[name]:
        check_flowchart_disclosure_rebind(root, name, previous_hash)
        return
    if name in {SEARCH_STRATEGIES_DISCLOSURE_PATH, SEARCH_STRATEGIES_CONTROLLER_PATH}:
        check_search_strategies_disclosure_rebind(root, name, previous_hash)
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
