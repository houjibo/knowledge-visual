"""Validate grade boundaries, the local material review and the first primary science mapping."""
from hashlib import sha256
import json
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/primary-science-ce25-source-2026-12-12.json'
MATERIAL = 'docs/assessments/primary-science-classification-materials-2026-12-12.json'
PREFIX = 'docs/plans/curriculum-crosswalks/primary-science-grade12-matter-ce25'
BANDS = ('1–2', '3–4', '5–6')
PAGE = 'science/materials.html'


def read(name):
    return json.loads((ROOT / name).read_text())


def check_source(source):
    structure = source['reference_structure']
    concepts = structure['concepts']
    assert [item['concept'] for item in concepts] == list(range(1, 14))
    assert structure['all_grades_core_concepts'] == 13
    assert structure['all_grades_learning_contents'] == sum(c['all_grades_learning_content_count'] for c in concepts) == 54
    assert source['full_current_pdf_obtained'] is False and source['site_mapping_complete'] is False
    assert source['attainment_claim'] is False
    scans = source['scanned_pages_read']
    assert {'cover', 'contents-1', 'contents-2', '19', '23', '182', '183', '184'} <= scans.keys()
    totals = dict.fromkeys(BANDS, 0)
    for concept in concepts:
        assert set(concept['primary_bands']) == set(BANDS)
        for band, entry in concept['primary_bands'].items():
            last = 0
            for group in entry['source_groups']:
                number, subsection = map(int, group['learning_content'].split('.'))
                assert number == concept['concept'] and 1 <= subsection <= concept['all_grades_learning_content_count']
                assert group['first'] == last + 1 and group['last'] >= group['first']
                assert str(group['printed_page']) in scans, group
                last = group['last']
            assert last == entry['numbered_count'], (concept['concept'], band)
            totals[band] += last
    assert totals == structure['primary_numbered_requirements'] == dict(zip(BANDS, (32, 71, 58)))
    assert source['other_dimensions']['required_inquiry_practice']['band_counts'] == dict(zip(BANDS, (13, 30, 35)))
    assert source['historical_comparison']['appendix4_primary_counts'] == dict(zip(BANDS, (13, 31, 34)))
    assert source['other_dimensions']['academic_sample']['primary_paragraphs_by_band'] == dict.fromkeys(BANDS, 4)


def check_mapping(source, content, academic):
    for walk in (content, academic):
        assert walk['source_review'] == SOURCE and walk['material_review'] == MATERIAL
        assert walk['source_url'] == source['reviewed_reproduction'] and walk['source_version'] == source['source_version']
        assert walk['global_stage_mapping_complete'] is False and walk['attainment_claim'] is False
        assert walk['coverage_percentage'] is None
    groups = source['reference_structure']['concepts'][0]['primary_bands']['1–2']['source_groups']
    locators = [(f"{g['learning_content']}／一至二年级／{n}", [g['printed_page']])
                for g in groups for n in range(g['first'], g['last'] + 1)]
    assert [(row['source_locator'], row['printed_pages']) for row in content['requirements']] == locators
    assert [r['printed_pages'] for r in academic['requirements']] == [[23]] * 4
    # These counts belong to a single reviewed lesson. New material can extend them after review.
    for walk, judgments in ((content, ('partial', 'partial', 'unmapped', 'unmapped', 'partial')),
                            (academic, ('partial', 'partial', 'unmapped', 'unmapped'))):
        assert [r['status'] for r in walk['requirements']] == list(judgments)
        for row in walk['requirements']:
            if row['status'] == 'partial':
                assert PAGE in row['evidence']
            else:
                assert row['evidence'] == []


def check_material(review):
    files = {name: sha256((ROOT / name).read_bytes()).hexdigest() for name in lesson_resources(ROOT, PAGE)}
    assert review['errors'] == [] and review['environment'] == 'clean-local-checkout'
    assert {f['width'] for f in review['flows']} == {320, 1280} and len(review['flows']) == 2
    assert {f['entry'] for f in review['packaged_flows']} == {'http:', 'file:'}
    for flow in review['flows'] + review['packaged_flows']:
        assert flow['before'] == flow['after'] == review['observed_revision'] and flow['normalNative']
        assert not flow['faultInjection'] and flow['geometry']['rootScroll'] == flow['width']
        assert {i['path']: i['sha256'] for i in flow['loaded']} == files
        result = flow['observed']
        assert '纸片还没有分组' in result['incomplete'] and '你把木片放进了蓝色组' in result['mixed']
        assert '红色组：木片、布片' in result['colour'] and '圆形组：木片、纸片' in result['complete']
        assert result['afterReset'] == result['colour'] and result['activityDone'] is False
    assert {(i['width'], i['state']) for i in review['images']} == {
        (width, state) for width in (320, 1280) for state in ('observe', 'wrong-colour', 'both-records')}
    assert all(i['actually_viewed'] and i['review'].strip() for i in review['images'])


def check_primary_science():
    source = read(SOURCE)
    check_source(source)
    check_mapping(source, read(PREFIX + '.json'), read(PREFIX + '-academic.json'))
    check_material(read(MATERIAL))
