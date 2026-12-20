"""Verify count-only browser assertion changes against prior evidence hashes."""
import hashlib
import json
import re
from check_measurement_catalog_history import previous_count as before_measurement_count

RECORD = 'docs/assessments/computer-count-test-rebinding-2026-12-15.json'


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
