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
FORMULA = 'docs/assessments/middle-chemistry-formula-materials-2026-12-12.json'
OBSERVATIONS = {'atom': ATOM, 'formula': FORMULA, 'water': ADJACENT, 'equation': ADJACENT}
PAGES = {'water': '03-water-hydrogen', 'atom': '04-atom-element', 'formula': '05-formula', 'equation': '06-equation'}
CONTENT = {
    '3.1': ([23], ['water', 'formula']), '3.2.1': ([23], ['atom', 'water', 'equation']),
    '3.2.2': ([23], ['atom', 'formula']), '3.2.3': ([24], ['atom', 'formula']),
    '3.3': ([24], ['equation']), '3.4': ([24], ['formula']), '3.5/(1)': ([24], ['water']), '3.5/(2)': ([24], []),
}
ACADEMIC = {
    '3/academic/1': ([24], ['atom']), '3/academic/2': ([24, 25], ['formula']),
    '3/academic/3': ([25], ['equation']), '3/academic/4': ([25], []),
}
ACADEMIC_PARTS = {
    '3/academic/1': {
        'element-classification': [], 'name-and-symbol': ['atom'], 'substance-classification': [],
        'nuclear-charge': ['atom'], 'periodic-lookup': ['atom'],
    },
    '3/academic/2': {
        'formulas': ['formula'], 'valence': ['formula'], 'formula-meaning': ['formula'],
        'composition-calculation': ['formula'], 'label-comparison': ['formula'],
    },
    '3/academic/3': {'particle-relations': [], 'everyday-explanation': [], 'infer-composition': ['equation']},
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


def check_formula_readings(observed):
    # The two zero sums for each substance are the comparisons this lesson teaches.
    counts = {
        'saltDouble': ('Na2Cl2', '+2', '-2', '0', '2NaCl'),
        'salt': ('NaCl', '+1', '-1', '0', '写法正确'),
        'peroxideRatio': ('HO', '+1', '-1', '0', '2 个氧原子'),
        'peroxide': ('H2O2', '+2', '-2', '0', '写法正确'),
        'waterBefore': ('H2O2', '+2', '-4', '-2', '一个水分子'),
        'water': ('H2O', '+2', '-2', '0', '写法正确'),
        'free': ('H2O', '+2', '-2', '0', '还需知道物质及其组成'),
    }
    for key, (formula, positive, negative, total, explanation) in counts.items():
        value = observed[key]
        assert (value['formula'], value['positive'], value['negative'], value['sum']) == (formula, positive, negative, total), key
        assert explanation in value['feedback'], key
    expected_masses = {
        'saltMass': ('相对式量', '58.5', '2'), 'carbonateMass': ('相对式量', '100', '5'),
        'co2': ('相对分子质量', '44', '3'), 'glucose': ('相对分子质量', '180', '24'),
    }
    for key, (quantity, total, atoms) in expected_masses.items():
        value = observed[key]
        assert (value['quantity'], value['total'], value['atoms']) == (quantity, total, atoms), key
        assert value['title'].endswith(quantity) and value['calculation'].endswith(total), key
    assert observed['explorationDone'] is False


def check_composition(data=None, maps=None, adjacent=None, formula=None):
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
    records = {
        ATOM: load(ATOM), ADJACENT: load(ADJACENT) if adjacent is None else adjacent,
        FORMULA: load(FORMULA) if formula is None else formula,
    }
    for topic, slug in PAGES.items():
        page = 'chemistry/middle/' + slug + '.html'
        observation = OBSERVATIONS[topic]
        assert data['materials'][topic] == {'page': page, 'observation': observation}
        record = records[observation]
        assert not record['errors']
        flows = [flow for flow in record['flows'] if flow['topic'] == topic]
        assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
        expected_files = {p: hashlib.sha256(local_file(ROOT, p).read_bytes()).hexdigest() for p in lesson_resources(ROOT, page)}
        if topic == 'water':
            from check_water_composition_history import previous_page
            for asset in ('water-composition.css', 'water-composition-model.js', 'water-composition.js'):
                expected_files.pop('chemistry/middle/assets/' + asset)
            expected_files[page] = hashlib.sha256(previous_page(local_file(ROOT, page).read_bytes())).hexdigest()
            assert expected_files[page] == 'bfdc54b84ec2a8d8dff8c0207790bae06974601e4bbdc8971deff6ffeb2df6a3'
        if topic == 'formula':
            # The dated observation belongs to the page before the label activity was added.
            expected_files.pop('chemistry/middle/assets/label-comparison-model.js')
            for asset in ('carbon-structure-model.js', 'carbon-structure.js', 'carbon-structure.css'):
                expected_files.pop('chemistry/middle/assets/' + asset)
            expected_files[page] = '801c1d9ae979177bf10588c101348661e0bf18cf585832f012e64be6159c46a5'
        if topic == 'equation':
            from check_reaction_composition_history import previous_equation_page
            expected_files.pop('chemistry/middle/assets/reaction-composition-model.js')
            expected_files.pop('chemistry/middle/assets/reaction-composition.js')
            from property_inference_history import before_property_inference
            for asset in ('property-inference.css', 'property-inference-model.js', 'property-inference.js'):
                expected_files.pop('chemistry/middle/assets/' + asset)
            old = previous_equation_page(before_property_inference(local_file(ROOT, page).read_bytes()))
            expected_files[page] = hashlib.sha256(old).hexdigest()
            assert expected_files[page] == '1cfa79a371e0c0155dbfd991ec773e9f7def123f67b5fbed367f2c06571345d6'
        for flow in flows:
            assert flow['before'] == flow['after'] == record['observed_revision']
            assert flow['normalNative'] is True and flow['faultInjection'] is False
            assert {f['path']: f['sha256'] for f in flow['loaded']} == expected_files, page
            if topic == 'formula':
                check_formula_readings(flow['observed'])
        images = [image for image in record['images'] if image['topic'] == topic]
        assert {i['width'] for i in images if i['actually_viewed'] and i['review'].strip()} == {320, 1280}
    # The public observations made before the repair remain a dated reproduction.
    for flow in records[ADJACENT]['flows']:
        observed = flow['observed']
        if flow['topic'] == 'formula':
            assert flow['normalNative'] is True and flow['faultInjection'] is False
            assert flow['before'] == flow['after'] == '7cbad11ae90171aba272022a46105fb17bb9d3f8'
            old_page = next(item for item in flow['loaded'] if item['path'] == flow['page'])
            assert old_page['sha256'] == 'd3e81c4606cde1797e76b159848c04074fb0e0da6ea651a82a9a8db2a756539b'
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
