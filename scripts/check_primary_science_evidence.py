"""Validate grade boundaries, the local material review and the first primary science mapping."""
from hashlib import sha256
import json
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_design_brief_history import previous_page

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/primary-science-ce25-source-2026-12-12.json'
MATERIAL = 'docs/assessments/primary-science-classification-materials-2026-12-12.json'
PREFIX = 'docs/plans/curriculum-crosswalks/primary-science-grade12-matter-ce25'
BANDS = ('1–2', '3–4', '5–6')
PAGE = 'science/materials.html'
WATER = 'science/matter-changes.html'
ENGINEERING_REVIEW = 'docs/assessments/primary-science-paper-box-materials-2026-12-12.json'
ENGINEERING = 'docs/plans/curriculum-crosswalks/primary-science-grade34-engineering-ce25'
AIR_REVIEW = 'docs/assessments/primary-science-air-observation-2026-12-15.json'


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
        assert walk['additional_material_review'] == ENGINEERING_REVIEW
        assert walk['air_observation_review'] == AIR_REVIEW
        assert walk['source_url'] == source['reviewed_reproduction'] and walk['source_version'] == source['source_version']
        assert walk['global_stage_mapping_complete'] is False and walk['attainment_claim'] is False
        assert walk['coverage_percentage'] is None
    groups = source['reference_structure']['concepts'][0]['primary_bands']['1–2']['source_groups']
    locators = [(f"{g['learning_content']}／一至二年级／{n}", [g['printed_page']])
                for g in groups for n in range(g['first'], g['last'] + 1)]
    assert [(row['source_locator'], row['printed_pages']) for row in content['requirements']] == locators
    assert [r['printed_pages'] for r in academic['requirements']] == [[23]] * 4
    # Air requires its dedicated observation record; a density calculation is not evidence.
    observation = academic.get('observation_record_review')
    academic_judgments = ('partial', 'partial', 'partial' if observation else 'unmapped', 'unmapped')
    for walk, judgments in ((content, ('partial', 'partial', 'partial', 'partial', 'partial')),
                            (academic, academic_judgments)):
        assert [r['status'] for r in walk['requirements']] == list(judgments)
        for row in walk['requirements']:
            if row['status'] == 'partial':
                if row['id'] == 'CE25-SCIENCE-G12-MATTER-ACADEMIC-3':
                    assert observation in row['evidence'] and PAGE in row['evidence']
                elif row['id'] == 'CE25-SCIENCE-G12-MATTER-3':
                    assert PAGE in row['evidence'] and AIR_REVIEW in row['evidence']
                    assert '真实课堂观察仍待核' in row['gap']
                else:
                    page = WATER if row['id'] == 'CE25-SCIENCE-G12-MATTER-4' else PAGE
                    assert page in row['evidence']
            else:
                assert row['evidence'] == []
    air_water = academic['requirements'][0]['diagnostic_checks'][1]
    assert air_water['status'] == 'partial' and AIR_REVIEW in air_water['evidence']
    assert '真实课堂观察' in air_water['gap']


def check_air_review(review):
    assert review['source']['printed_page'] == 19
    assert review['source']['locator'] == '1.2／一至二年级／3'
    assert review['source']['full_current_pdf_obtained'] is False
    assert review['source']['scanned_reproduction'] == read(SOURCE)['reviewed_reproduction']
    assert review['physical_observation_completed'] is False
    assert review['learning_attainment_claim'] is False
    resources = current_lesson_files()
    assert review['loaded_resources'] == resources
    assert {flow['width'] for flow in review['browser_flows']} == {320, 1280}
    assert len(review['browser_flows']) == 2
    for flow in review['browser_flows']:
        assert flow['page'] == PAGE and flow['initial_record_gates_card']
        assert flow['teacher_card_identifies_simulation'] and flow['unknown_sample_smell_prohibited']
        assert flow['wrong_record_feedback'] and flow['corrected_record']
        assert flow['activity_marks_materials_progress'] is False
        assert flow['document_width'] == flow['viewport_width'] == flow['width']
    assert {(image['width'], image['state']) for image in review['images']} == {
        (320, 'corrected-record'), (1280, 'corrected-record')}
    for image in review['images']:
        path = ROOT / image['path']
        assert path.is_file() and sha256(path.read_bytes()).hexdigest() == image['sha256']
        assert image['actually_viewed'] and image['review'].strip()


def current_lesson_files():
    names = lesson_resources(ROOT, PAGE) - {'science/assets/design-brief-model.js', 'science/assets/design-brief.js', 'science/assets/paper-box-trial-model.js', 'science/assets/paper-box-trial.js', 'science/assets/observation-record.css', 'science/assets/observation-record-model.js', 'science/assets/observation-record.js'}
    resources = {name: sha256((ROOT / name).read_bytes()).hexdigest() for name in names}
    resources[PAGE] = sha256(previous_page((ROOT / PAGE).read_bytes())).hexdigest()
    return resources


def check_material(review, historical_files=None):
    files = current_lesson_files() if historical_files is None else historical_files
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


def check_design_review(review, content, academic):
    assert set(review['reviewed_source_pages']) == {'102', '103', '104', '105'}
    assert review['historical_comparison']['printed_pages'] == [102, 103, 104]
    assert review['physical_pupil_trials'] is None
    source = read(SOURCE)
    for walk in (content, academic):
        assert walk['source_url'] == source['reviewed_reproduction'] and walk['source_version'] == source['source_version']
        assert walk['source_review'] == SOURCE and walk['material_review'] == ENGINEERING_REVIEW
        assert not walk['attainment_claim'] and not walk['global_stage_mapping_complete'] and walk['coverage_percentage'] is None
    groups = source['reference_structure']['concepts'][12]['primary_bands']['3–4']['source_groups']
    expected = [(f"{g['learning_content']}／三至四年级／{n}", [g['printed_page']]) for g in groups for n in range(g['first'], g['last'] + 1)]
    assert [(r['source_locator'], r['printed_pages']) for r in content['requirements']] == expected
    assert [r['status'] for r in content['requirements']] == ['partial', 'partial', 'partial', 'unmapped', 'unmapped']
    assert [r['printed_pages'] for r in academic['requirements']] == [[104]] * 4
    assert [r['status'] for r in academic['requirements']] == ['partial', 'partial', 'unmapped', 'unmapped']
    for walk in (content, academic):
        for row in walk['requirements']:
            assert (PAGE in row['evidence']) == (row['status'] == 'partial'), row['id']

    before = review['production_before']
    assert {(flow['topic'], flow['width']) for flow in before} == {(topic, width) for topic in ('water', 'air', 'metal', 'area') for width in (320, 1280)}
    assert len({flow['before'] for flow in before}) == 1
    for flow in before:
        observation = flow['observed']
        if flow['topic'] == 'water':
            assert flow['entry'] == WATER and '液态（水）' in observation['mode']
        elif flow['topic'] == 'air':
            assert '空气' in observation['mode'] and '343' in observation['acoustics']
        elif flow['topic'] == 'metal':
            assert observation['designEntryCount'] == 0 and '铜导线' in observation['feedback']
        else:
            assert '封闭长方体' in observation['task']
    design = review['design']
    assert design['environment'] == 'clean-local-checkout' and not design['errors']
    assert design['observed_revision'] == review['classification_recheck']['observed_revision']
    assert {f['entry'] for f in design['packaged_flows']} == {'file:', 'http:'}
    files = {item['path']: item['sha256'] for item in design['flows'][0]['loaded']}
    for flows in (design['flows'], design['packaged_flows']):
        assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
        for f in flows:
            assert f['before'] == f['after'] == design['observed_revision'] and f['normalNative'] and not f['faultInjection']
            assert f['width'] == f['geometry']['rootScroll'] == f['geometry']['viewport']
            assert {item['path']: item['sha256'] for item in f['loaded']} == files
            values = f['observed']
            assert all(word not in values['beforeJudgement'] for word in ('放不下', '能平放', '盒壁只有'))
            assert '10 × 6 cm' in values['beforeJudgement'] and '6 × 2 cm' in values['beforeJudgement']
            assert '盒壁只有 1 cm' in values['tooLow'] and '底面放不下' in values['tooNarrow']
            assert '决定有依据' in values['neither'] and '96 cm²' in values['smaller'] and '140 cm²' in values['smaller']
            assert '新的长和宽' in values['resetOnNewBlock'] and '放不下 9 × 5 cm' in values['refusal']
            assert '方案乙能平放' in values['revised'] and not values['activityDone']
    assert {(i['width'], i['state']) for i in design['images']} == {(w, s) for w in (320, 1280) for s in ('before-judgement', 'two-revisions', 'fits', 'net')}
    assert all(i['actually_viewed'] and i['review'].strip() for i in design['images'])


def check_primary_science():
    source = read(SOURCE)
    check_source(source)
    check_mapping(source, read(PREFIX + '.json'), read(PREFIX + '-academic.json'))
    check_air_review(read(AIR_REVIEW))
    update = read(ENGINEERING_REVIEW)
    previous = read(MATERIAL)
    assert update['previous_classification_record'] == MATERIAL and previous['observed_revision'] == update['preceding_classification_revision']
    historical_files = {f['path']: f['sha256'] for f in previous['flows'][0]['loaded']}
    check_material(previous, historical_files)
    classification_files = {f['path']: f['sha256'] for f in update['classification_recheck']['flows'][0]['loaded']}
    check_material(update['classification_recheck'], classification_files)
    check_design_review(update, read(ENGINEERING + '.json'), read(ENGINEERING + '-academic.json'))
