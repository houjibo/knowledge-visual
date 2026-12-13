"""Bind a bounded shared-catalog repair without rewriting dated observations."""
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/catalog-document-title-review-2026-12-13.json'
CATALOG = 'assets/topic-catalog.js'
OLD_CATALOG = 'e35dbc452426206d3bab8fd7c2c5ee8ad238beec18f38424eae11cf8c01b26ea'
OLD_INVENTORY = '693e80bd51a0eac4a0342c888beb1b000cdc27250962a8152932e52f0789de16'
OLD_SEARCH = 'f7695072730048d47df02a1fa072a804ca5fe26ad6ee37002659cc868ac9c661'
KEYWORDS = {
    'ai/high/classifier-lab.html': ['合成二维样本', '分类图'],
    'ai/high/train-test-generalization.html': ['训练集', '留出测试集', '分类阈值'],
    'ai/uni/neuron-forward-pass.html': ['双输入', '单输出', '神经元示意图'],
}
HISTORICAL = {
    'docs/assessments/primary-safe-sharing-materials-2026-12-12.json': '866d1d6f03d5f2e1a54cb690a0262753f0235e832d034d0b7bc46e2c2c191a83',
    'docs/assessments/primary-digital-code-labels-materials-2026-12-12.json': 'af36aa1e088614646384fa91e45dd01a34362006f4dd71402c6019a5fcbe98f7',
    'openspec/changes/curriculum-source-gap-baseline/cs2023-selected-material-navigation-review-2026-12-12.json': '63707bb6e0aefb137d9b54960063de7f8fced12bd0e7e6e6565f179f51f52c96',
}
TITLES = [
    ('ai/high/classifier-lab.html', '分类边界实验室 · 高中人工智能合成二维样本分类图', '分类边界实验室 · 高中人工智能'),
    ('ai/high/train-test-generalization.html', '训练与测试集实验室 · 高中人工智能训练集和留出测试集样本及分类阈值', '训练与测试集实验室 · 高中人工智能'),
    ('ai/uni/neuron-forward-pass.html', '神经元前向计算器 · 大学人工智能双输入单输出神经元示意图', '神经元前向计算器 · 大学人工智能'),
]


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def check_review(data=None, root=ROOT):
    data = json.loads((root / REVIEW).read_text()) if data is None else data
    assert data.get('kind') == 'shared-catalog-document-title-review', 'catalog review identity changed'
    assert re.fullmatch(r'[0-9a-f]{40}', data.get('before_revision', '')), 'catalog baseline revision missing'
    assert data.get('old_catalog_sha256') == OLD_CATALOG and data.get('old_inventory_sha256') == OLD_INVENTORY, 'catalog prior bytes changed'
    expected = [dict(path=p, old_title=old, current_title=new) for p, old, new in TITLES]
    assert data.get('changed_titles') == expected, 'catalog title repair scope changed'
    assert data.get('unchanged_identity_alias_classification_fields') is True and data.get('html_bodies_unchanged') is True, 'catalog repair claims changed'
    keyword_raw = (root / 'scripts/topic_search_keywords.json').read_bytes()
    assert data.get('explicit_search_keywords') == json.loads(keyword_raw) == KEYWORDS and data.get('keyword_source_sha256') == sha(keyword_raw), 'catalog explicit keyword scope changed'
    for flag in ('course_status_change', 'global_stage_mapping_complete', 'attainment_claim', 'legacy_learning_flows_reexecuted'):
        assert data.get(flag) is False, 'catalog review exceeds metadata boundary'
    audit = data.get('metadata_audit', {})
    assert (audit.get('html_files'), audit.get('before_mismatches'), audit.get('after_mismatches'), audit.get('page_scripts_executed')) == (424, 3, 0, False), 'catalog metadata oracle scope changed'
    for key in ('before_report_sha256', 'after_report_sha256'):
        assert re.fullmatch(r'[0-9a-f]{64}', audit.get(key, '')), 'catalog metadata oracle identity missing'
    native = data.get('browser_subset', {})
    assert native.get('test_files') == ['tests/browser/catalog-document-title.spec.js', 'tests/browser/site-search.spec.js', 'tests/browser/high-ai-train-test-visualization.spec.js', 'tests/browser/published-site.spec.js'], 'catalog browser scope changed'
    assert (native.get('passed'), native.get('skipped'), native.get('unexpected'), native.get('flaky')) == (44, 0, 0, 0), 'catalog browser result changed'
    assert re.fullmatch(r'[0-9a-f]{64}', native.get('report_sha256', '')), 'catalog browser report identity missing'

    records = data.get('historical_records', {})
    assert set(records) == set(HISTORICAL), 'catalog historical scope changed'
    for name, checksum in HISTORICAL.items():
        row = records[name]
        assert row.get('sha256') == checksum and sha((root / name).read_bytes()) == checksum, 'catalog historical observation changed'
        original = json.loads((root / name).read_text())
        loaded = original['loaded_sha256'] if 'loaded_sha256' in original else original['actual_visual_review']['runtime_hashes']
        assert row.get('catalog_sha256') == loaded[CATALOG] == OLD_CATALOG, 'catalog historical prior resource changed'
        additional = row.get('additional_changed_resources', {})
        expected_additional = {'assets/home-search.js': data['shared_resource_changes']['assets/home-search.js']} if 'assets/home-search.js' in loaded else {}
        assert additional == expected_additional and all(loaded[k] == v['prior_sha256'] for k, v in additional.items()), 'catalog additional shared binding changed'
        assert row.get('other_loaded_sha256') == {k: v for k, v in loaded.items() if k != CATALOG and k not in additional}, 'catalog other-resource scope changed'
        for path, original_sha in row['other_loaded_sha256'].items():
            assert sha((root / path).read_bytes()) == original_sha, 'catalog other loaded resource changed; re-audit'

    raw = (root / CATALOG).read_bytes()
    assert data.get('current_catalog_sha256') == sha(raw), 'catalog current bytes changed; re-audit'
    search_raw = (root / 'assets/home-search.js').read_bytes()
    assert data.get('shared_resource_changes') == {
        CATALOG: dict(prior_sha256=OLD_CATALOG, current_sha256=sha(raw)),
        'assets/home-search.js': dict(prior_sha256=OLD_SEARCH, current_sha256=sha(search_raw)),
    }, 'catalog shared resource binding changed'
    addition = b'...(item.keywords || []), '
    assert search_raw.count(addition) == 1 and sha(search_raw.replace(addition, b'', 1)) == OLD_SEARCH, 'catalog search behavior changed beyond explicit keywords'
    catalog = json.loads(raw.decode().split('window.KV_TOPIC_CATALOG = ', 1)[1].rsplit(';', 1)[0])
    inventory_raw = (root / 'docs/assessments/page-inventory.json').read_bytes()
    assert data.get('current_inventory_sha256') == sha(inventory_raw), 'catalog current inventory changed; re-audit'
    inventory = json.loads(inventory_raw)
    assert inventory['total'] == len(inventory['pages']) == 424, 'catalog inventory page scope changed'
    for rows in (catalog, inventory['pages']):
        by_path = {row['path']: row for row in rows}
        for path, old, new in TITLES:
            assert by_path[path]['title'] == new, 'catalog document title differs'
            by_path[path]['title'] = old
            if rows is catalog:
                assert by_path[path].pop('keywords', None) == KEYWORDS[path], 'catalog explicit keywords omitted'
    restored_catalog = '// Generated by scripts/build_topic_catalog.py; do not edit by hand.\nwindow.KV_TOPIC_CATALOG = ' + json.dumps(catalog, ensure_ascii=False, separators=(',', ':')) + ';\n'
    assert sha(restored_catalog.encode()) == OLD_CATALOG, 'catalog non-title fields changed'
    assert sha((json.dumps(inventory, ensure_ascii=False, indent=2) + '\n').encode()) == OLD_INVENTORY, 'catalog inventory non-title fields changed'
    return data


def check_shared_catalog_rebinding(root, record_path, record_sha256, name, prior_sha256):
    assert name == CATALOG and prior_sha256 == OLD_CATALOG, 'catalog prior resource not reviewed'
    record = check_review(root=root)
    assert record_path in HISTORICAL and record['historical_records'][record_path]['sha256'] == record_sha256, 'catalog inherited observation not reviewed'
    return record['current_catalog_sha256']


if __name__ == '__main__':
    check_review()
    print('Shared catalog: three title repairs; three historical observations and other resources preserved')
