"""Check the bounded property-prediction and test-evidence review."""
import hashlib
import json
import struct
from pathlib import Path
from check_high_chemistry_property_history import prior_page, PREVIOUS
from inquiry_process_history import ASSETS as PROCESS_ASSETS
from check_high_chemistry_apparatus_history import previous_apparatus_page, ASSETS
from check_physics_measurement_evidence import lesson_resources
from separation_balance_history import ASSETS as SEPARATION_ASSETS
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'chemistry/high/12-experiment.html'
REVIEW = 'docs/assessments/high-chemistry-property-evidence-2026-12-16.json'
WALK = 'docs/plans/curriculum-crosswalks/high-chemistry-inquiry-hs25-academic.json'


def read(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check(review=None):
    r = read(REVIEW) if review is None else review
    assert r['id'] == 'HS25-CHEM-INQUIRY-PROPERTY-EVIDENCE'
    assert len(r['base_revision']) == 40 and r['previous_page_sha256'] == PREVIOUS
    prior_page(local_file(ROOT, PAGE).read_bytes())
    assert r['source'] == {
        'mirror':'https://qn1-next.xuetangonline.com/17742336741798.pdf',
        'sha256':'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f',
        'pdf_pages':108,'file_page':17,'printed_page':14,
        'locator':'五、课程内容／必修课程／主题1的学业要求／第4条','visually_reviewed':True}
    assert r['science_sources'] == [
        'https://downloads.regulations.gov/EPA-HQ-OPP-2012-0809-0003/content.pdf',
        'https://pubchem.ncbi.nlm.nih.gov/compound/Sodium-bicarbonat',
        'https://yedu.ca/mod/book/view.php?chapterid=5391&id=2888']
    assert r['mapping'] == {'status':'partial','student_attainment':False,'real_experiment':False,'apparatus_selection':False}
    assert r['activity'] == {'tasks':['carbonate','chloride','dilution'],'model_combinations':105,
                             'browser_passed':6,'test':'tests/browser/high-chemistry-property-evidence.spec.js'}
    historical = {p:digest(p) for p in sorted(lesson_resources(ROOT, PAGE) - ASSETS - PROCESS_ASSETS - SEPARATION_ASSETS)}
    historical[PAGE] = hashlib.sha256(previous_apparatus_page(local_file(ROOT, PAGE).read_bytes())).hexdigest()
    assert r['resources'] == historical
    assert [i['width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = f"docs/assessments/evidence/chem-property-{image['width']}.png"
        data = local_file(ROOT, path).read_bytes()
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',data[16:20])[0] > 0
    walk = read(WALK)
    row = next(x for x in walk['requirements'] if x['id'] == 'HS25-CHEM-INQUIRY-AR-04')
    assert walk['property_evidence_review'] == REVIEW and row['status'] == 'partial'
    assert REVIEW in row['evidence']
    other = next(x for x in row['diagnostic_checks'] if x['key'] == 'other-experiments')
    assert other['status'] == 'partial' and REVIEW in other['evidence']
    assert walk.get('coverage_percentage') is None and walk.get('attainment_claim') in (None, False)
    if 'publication' in r:
        assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4479,
                                  'configuration_skipped':15,'development_pages_loaded':427,'release_pages_loaded':427}
        pub = r['publication']
        assert len(pub['revision']) == 40 and pub['successful_jobs'] == 7
        assert pub['site_files_modified'] is False and pub['matching_public_resources'] == len(r['resources'])
        assert pub['normal_public_browser_passed'] == 4 and pub['verified_public_resources'] == 143
    return True


if __name__ == '__main__':
    check()
    print('High chemistry property evidence: source, historical page, resources and scope checked.')
