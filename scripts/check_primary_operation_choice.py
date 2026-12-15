"""Check the bounded first-stage operation-choice and inverse practice."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_primary_operation_history import previous_page, PREVIOUS
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/topics/intro-to-division/index.html'
REVIEW = 'docs/assessments/primary-math-operation-choice-2026-12-16.json'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check(review=None):
    r = json.loads(local_file(ROOT, REVIEW).read_text()) if review is None else review
    assert r['id'] == 'CE25-MATH-G12-OPERATION-CHOICE'
    assert len(r['base_revision']) == 40 and r['previous_page_sha256'] == PREVIOUS
    previous_page(local_file(ROOT, PAGE).read_bytes())
    assert r['source'] == {
        'url':'https://tiesto-math.com/standard-2025.pdf',
        'sha256':'01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601',
        'bytes':40252808,'pdf_pages':186,'reviewed_file_pages':[21,22],
        'printed_pages':[18,19],'content':'CE25-MATH-G12-NUM-3',
        'academic':'CE25-MATH-G12-NUM-ACADEMIC-2',
        'official_2022_comparison':'https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220510531636118932.pdf',
        'current_copy_is_independent_mirror':True}
    assert r['mapping'] == {'content_status':'partial','academic_status':'partial',
                            'student_attainment':False,'coverage_percentage':None}
    assert r['activity'] == {'problems':8,'operations':['+','−','×','÷'],
                             'browser_passed':10,'test':'tests/browser/primary-math-operation-check.spec.js'}
    assert r['resources'] == {p:digest(p) for p in sorted(lesson_resources(ROOT,PAGE))}
    assert [i['width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = f"docs/assessments/evidence/operation-check-{image['width']}.png"
        data = local_file(ROOT,path).read_bytes()
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed']
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',data[16:20])[0] == image['width']
    if 'publication' in r:
        assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4473,
                                   'configuration_skipped':15,'development_pages_loaded':427,'release_pages_loaded':427}
        pub = r['publication']
        assert len(pub['revision']) == 40 and pub['actions_run'] == 49661103173
        assert pub['successful_jobs'] == 7 and pub['site_files_modified'] is False
        assert pub['matching_public_resources'] == len(r['resources'])
        assert pub['normal_public_browser_passed'] == 4 and pub['verified_public_resources'] == 143
    return True


if __name__ == '__main__':
    check()
    print('Primary operation choice: source, historical page, resources and visuals checked.')
