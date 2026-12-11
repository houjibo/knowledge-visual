"""Validate the bounded chemistry comparison against the reviewed source pages and materials."""
import hashlib
import json
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/middle-chemistry-composition-source-2026-12-12.json'
MAP = 'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json'
ACADEMIC_MAP = 'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json'
ATOM = 'docs/assessments/middle-chemistry-isotope-materials-2026-12-12.json'
ADJACENT = 'docs/assessments/middle-chemistry-composition-adjacent-2026-12-12.json'
PAGES = {'water': '03-water-hydrogen', 'atom': '04-atom-element', 'formula': '05-formula', 'equation': '06-equation'}
CONTENT = {
    '3.1': ([23], ['water', 'formula']), '3.2.1': ([23], ['atom', 'water', 'equation']),
    '3.2.2': ([23], ['atom', 'formula']), '3.2.3': ([24], ['atom', 'formula']),
    '3.3': ([24], []), '3.4': ([24], []), '3.5/(1)': ([24], []), '3.5/(2)': ([24], []),
}
ACADEMIC = {
    '3/academic/1': ([24], ['atom']), '3/academic/2': ([24, 25], ['formula']),
    '3/academic/3': ([25], []), '3/academic/4': ([25], []),
}
ACADEMIC_PARTS = {
    '3/academic/1': {
        'element-classification': [], 'name-and-symbol': ['atom'], 'substance-classification': [],
        'nuclear-charge': ['atom'], 'periodic-lookup': ['atom'],
    },
    '3/academic/2': {
        'formulas': ['formula'], 'valence': ['formula'], 'formula-meaning': ['formula'],
        'composition-calculation': ['formula'], 'label-comparison': [],
    },
    '3/academic/3': {'particle-relations': [], 'everyday-explanation': [], 'infer-composition': []},
    '3/academic/4': {'situated-analysis': [], 'reasoned-judgment': []},
}
SCAN_DIGESTS = {
    'title': 'd4e7833ac85ce1a8ab70856ba6939ce68a22e4441bfcda1f5be6e58df9631f28',
    'contents': 'e81b69778e27c7bb661d9248c3b62011a9a557cc3e9856b5c6c7221c2a2faa46',
    '23': '7adc745d0e0f48c3883480ed1f3cc2b002b4297a464e103443f7760e7724c02f',
    '24': '5789f743f782d1a8a603e0f0e1736c2edb5425784bb17501df20d8be966f91d9',
    '25': '0c5aa2af92ae8b242861961df3153be3578fd205532ef346c92c191c7bea03ed',
}


def load(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def check_composition(data=None, maps=None, adjacent=None):
    data = load(SOURCE) if data is None else data
    maps = [load(MAP), load(ACADEMIC_MAP)] if maps is None else maps
    assert set(data) == {'id', 'scope', 'official_pdf_identity_verified', 'global_stage_mapping_complete', 'coverage_percentage',
                         'attainment_claim', 'source', 'structural_headings', 'teaching_hints_are_context', 'materials', 'next_step'}
    assert data['id'] == 'CE25-CHEM-COMPOSITION' and data['coverage_percentage'] is None
    assert all(data[k] is False for k in ('official_pdf_identity_verified', 'global_stage_mapping_complete', 'attainment_claim'))
    assert data['teaching_hints_are_context'] is True and data['structural_headings'] == ['3.2', '3.5']
    source = data['source']
    assert source['edition'] == '2022年版2025年修订' and source['school_attachment_status'] == 403
    assert source['historical']['sha256'] == '8e04592efba9a6baf41ebf6970d868f2461fbd8e43328fb2ddb57165aa0c2b5c'
    scans = source['read_scans']
    assert {label: item['sha256'] for label, item in scans.items()} == SCAN_DIGESTS
    assert all(item['visually_read_in_browser'] is True for item in scans.values())
    assert len(maps) == 2
    for walk, expected in zip(maps, (CONTENT, ACADEMIC)):
        assert walk['source_review'] == SOURCE and walk['source_url'] == source['article']
        assert walk['global_stage_mapping_complete'] is False and walk['attainment_claim'] is False and walk['coverage_percentage'] is None
        rows = walk['requirements']
        assert [row['source_locator'] for row in rows] == list(expected), 'missing, repeated or wrong-dimension source unit'
        for row in rows:
            pages, evidence = expected[row['source_locator']]
            assert row['printed_pages'] == pages and row['ce22_pdf_pages'] == [p + 7 for p in pages]
            assert row['objective'].strip() and row['gap'].strip() and row['comparison'] == 'selected-meaning-retained'
            assert row['direct'] == evidence and row['status'] == ('partial' if evidence else 'unmapped')
            assert row['evidence'] == sorted(data['materials'][k]['page'] for k in evidence)
            if expected is ACADEMIC:
                required = ACADEMIC_PARTS[row['source_locator']]
                checks = row['diagnostic_checks']
                assert [item['key'] for item in checks] == list(required)
                for item in checks:
                    activities = required[item['key']]
                    assert item['status'] == ('partial' if activities else 'unmapped')
                    assert item['evidence'] == [data['materials'][k]['page'] for k in activities]
            assert set(row['related']) <= PAGES.keys() and not set(evidence).intersection(row['related'])
    assert set(data['materials']) == PAGES.keys()
    current = {ATOM: load(ATOM), ADJACENT: load(ADJACENT) if adjacent is None else adjacent}
    for topic, slug in PAGES.items():
        page = 'chemistry/middle/' + slug + '.html'
        observation = ATOM if topic == 'atom' else ADJACENT
        assert data['materials'][topic] == {'page': page, 'observation': observation}
        record = current[observation]
        assert not record['errors']
        flows = [flow for flow in record['flows'] if flow['topic'] == topic]
        assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
        expected_files = {p: hashlib.sha256(local_file(ROOT, p).read_bytes()).hexdigest() for p in lesson_resources(ROOT, page)}
        for flow in flows:
            assert flow['before'] == flow['after'] == record['observed_revision']
            assert flow['normalNative'] is True and flow['faultInjection'] is False
            assert {f['path']: f['sha256'] for f in flow['loaded']} == expected_files, page
        images = [image for image in record['images'] if image['topic'] == topic]
        assert {i['width'] for i in images if i['actually_viewed'] and i['review'].strip()} == {320, 1280}
    for flow in current[ADJACENT]['flows']:
        observed = flow['observed']
        if flow['topic'] == 'formula':
            assert (observed['water']['formula'], observed['co2']['total'], observed['co2']['atoms']) == ('H2O', '44', '3')
            assert observed['salt']['formula'] == 'Na2Cl2' and '有效的化学式' in observed['salt']['feedback']
        elif flow['topic'] == 'equation':
            assert '173 = 173' in observed['totals'] and '元素种类不变' in observed['rule']
        elif flow['topic'] == 'water':
            assert '水由氢元素和氧元素组成' in observed['phenomena']
    return True


if __name__ == '__main__':
    assert check_composition()
    print('Chemistry composition: 8 selected content units and 4 separate academic paragraphs, 4 reviewed pages.')
