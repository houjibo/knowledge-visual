"""Check the bounded CS2023 Turing-test mapping, sources and runtime evidence."""
import hashlib
import json
import struct
import subprocess
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_turing_catalog_history import previous_catalog, previous_count
from check_generative_catalog_history import AI_COUNT_TESTS

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'ai/uni/turing-test.html'
REVIEW = 'docs/assessments/university-ai-turing-test-2026-12-16.json'
WALK = 'docs/plans/curriculum-crosswalks/university-ai-cs2023-introduction.json'


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def check(review=None):
    r = read(REVIEW) if review is None else review
    assert r['id'] == 'CS2023-AI-TURING-TEST' and len(r['base_revision']) == 40
    walk = read(WALK)
    assert walk['turing_review'] == REVIEW
    topic = next(t for t in walk['topics'] if t['id'] == '3')
    child = next(t for t in topic['children'] if t['id'] == '3.a')
    assert topic['status'] == child['status'] == walk['illustrative_outcomes'][0]['status'] == 'partial'
    assert all(t['status'] == 'unmapped' for t in topic['children'][1:])
    assert r['source'] == {
        'url':'https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf',
        'sha256':'6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb',
        'bytes':3801591,'reviewed_pdf_pages':[5,6],'unit':'AI-Introduction',
        'topic':'3.a','illustrative_outcome':'1'}
    assert r['turing'] == {
        'doi':'https://doi.org/10.1093/mind/LIX.236.433',
        'scan':'https://www.cs.mcgill.ca/~dprecup/courses/AI/Materials/turing1950.pdf',
        'sha256':'f2d8540600ca8a94897ce7eaf35d99d336d4b39191fee4481696487c2369b3b4',
        'bytes':723184,'printed_pages':[433,434]}
    assert r['interpretation'] == 'https://plato.stanford.edu/entries/turing-test/'
    assert r['mapping'] == {'partial_topics':['3','3.a'],'partial_outcomes':['1'],
                            'other_units_reviewed':False,'coverage_percentage':None,'student_attainment':False}
    assert r['activity'] == {'fictional':True,'cases':5,'answer_combinations':125,'browser_local':10,
                             'browser_test':'tests/browser/university-ai-turing-test.spec.js'}
    assert r['resources'] == {p:digest(local_file(ROOT,p).read_bytes()) for p in sorted(lesson_resources(ROOT,PAGE))}
    assert r['prior_catalog_sha256'] == '1019ff308c86dfd50873e8c9c5806a2dde5f6bf9924276abc4ef37996d9bc0c5'
    assert digest(previous_catalog(local_file(ROOT,'assets/topic-catalog.js').read_bytes())) == r['prior_catalog_sha256']
    assert set(r['prior_count_hashes']) == AI_COUNT_TESTS | {'index.html'}
    for name, sha in r['prior_count_hashes'].items():
        assert digest(previous_count(name,local_file(ROOT,name).read_bytes())) == sha, name
    assert [i['width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = f"docs/assessments/evidence/turing-test-{image['width']}.png"
        data = local_file(ROOT,path).read_bytes()
        assert image['path'] == path and image['sha256'] == digest(data) and image['actually_viewed'] is True
        assert data[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',data[16:20])[0] == image['pixel_width'] == image['width']
    assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4497,
                                'configuration_skipped':15,'development_pages_loaded':428,'release_pages_loaded':428}
    if 'publication' in r:
        p = r['publication']
        assert len(p['revision']) == 40 and str(p['actions_run']).isdigit()
        assert p['successful_jobs'] == 7 and p['site_files_modified'] is False
        assert p['verified_public_resources'] == 143 and p['matching_public_resources'] == len(r['resources'])
        assert p['normal_public_browser_passed'] == 4
    return True


if __name__ == '__main__':
    check()
    print('University AI Turing test: bounded source, history and runtime evidence checked.')
