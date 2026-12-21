"""Check the bounded apparatus-selection evidence and its historical page."""
import hashlib
import json
import struct
from pathlib import Path
from check_high_chemistry_apparatus_history import previous_apparatus_page, PREVIOUS
from inquiry_process_history import before_inquiry_process, ASSETS as PROCESS_ASSETS
from check_physics_measurement_evidence import lesson_resources
from separation_balance_history import ASSETS as SEPARATION_ASSETS
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/12-experiment.html'
REVIEW = 'docs/assessments/high-chemistry-apparatus-choice-2026-12-16.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inquiry-hs25-academic.json'


def read(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check(review=None):
    r = read(REVIEW) if review is None else review
    assert r['id'] == 'HS25-CHEM-INQUIRY-APPARATUS-CHOICE'
    assert len(r['base_revision']) == 40 and r['previous_page_sha256'] == PREVIOUS
    previous_apparatus_page(local_file(ROOT, PAGE).read_bytes())
    assert r['source'] == {
        'mirror':'https://qn1-next.xuetangonline.com/17742336741798.pdf',
        'sha256':'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f',
        'pdf_pages':108,'file_page':17,'printed_page':14,
        'locator':'五、课程内容／必修课程／主题1的学业要求／第4条'}
    assert r['science_sources'] == [
        'https://edu.rsc.org/download?ac=523233',
        'https://education.nsw.gov.au/content/dam/main-education/asset-management/chemical-safety/3._Section_3_Curriculum_Support.pdf',
        'https://ncert.nic.in/pdf/publication/sciencelaboratorymanuals/classX/science/jelm102.pdf']
    assert r['mapping'] == {'status':'partial','student_attainment':False,'real_experiment':False}
    assert r['activity'] == {'tasks':['carbon','peroxide','permanganate'],'model_combinations':375,
                             'browser_passed':8,'test':'tests/browser/high-chemistry-apparatus-choice.spec.js'}
    expected = {p:digest(p) for p in sorted(lesson_resources(ROOT, PAGE) - PROCESS_ASSETS - SEPARATION_ASSETS)}
    expected[PAGE] = hashlib.sha256(before_inquiry_process(local_file(ROOT, PAGE).read_bytes())).hexdigest()
    assert r['resources'] == expected
    assert [(i['variant'],i['width']) for i in r['images']] == [
        ('air',1280),('air',320),('water',1280),('water',320)]
    for image in r['images']:
        variant = 'water-' if image['variant'] == 'water' else ''
        path = f"docs/assessments/evidence/chem-apparatus-{variant}{image['width']}.png"
        data = local_file(ROOT, path).read_bytes()
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',data[16:20])[0] > 0
    walk = read(WALK)
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-CHEM-INQUIRY-AR-04')
    other = next(x for x in row['diagnostic_checks'] if x['key'] == 'other-experiments')
    assert walk['apparatus_evidence_review'] == REVIEW and row['status'] == other['status'] == 'partial'
    assert REVIEW in row['evidence'] and REVIEW in other['evidence']
    assert walk.get('coverage_percentage') is None and walk.get('attainment_claim') in (None, False)
    if 'publication' in r:
        assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4487,
                                   'configuration_skipped':15,'development_pages_loaded':427,'release_pages_loaded':427}
        pub = r['publication']
        assert len(pub['revision']) == 40 and pub['successful_jobs'] == 7
        assert pub['site_files_modified'] is False and pub['matching_public_resources'] == len(r['resources'])
        assert pub['normal_public_browser_passed'] == 4 and pub['verified_public_resources'] == 143
    return True


if __name__ == '__main__':
    check()
    print('High chemistry apparatus choice: source, historical page, resources and scope checked.')
