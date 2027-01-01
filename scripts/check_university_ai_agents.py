"""Validate the bounded CS2023 AI-Introduction mapping and activity."""
import hashlib
import json
import struct
from pathlib import Path
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from rational_behavior_history import before_rational_behavior

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/plans/curriculum-crosswalks/university-ai-cs2023-introduction.json'
PAGE = 'ai/uni/agent-environments.html'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check(review=None):
    r = json.loads(local_file(ROOT, REVIEW).read_text()) if review is None else review
    assert r['id'] == 'CS2023-AI-INTRODUCTION' and len(r['base_revision']) == 40
    assert r['knowledge_unit'] == 'AI-Introduction' and r['source_url'] == r['source']['url']
    assert r['source_sha256'] == r['source']['sha256'] and r['coverage_percentage'] is None
    assert r['global_stage_mapping_complete'] is False and r['additive_to_content_requirements'] is False
    assert r['source'] == {
        'url':'https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf',
        'sha256':'6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb',
        'bytes':3801591,'reviewed_pdf_pages':[5,6],'unit':'AI-Introduction',
        'source_date':'January 2024','shared_area':'UNI-CS','complete_area_reviewed':False}
    assert len(r['units']) == len(set(r['units'])) == 12
    assert r['units'][0] == 'AI-Introduction'
    assert [x['id'] for x in r['topics']] == [str(i) for i in range(1,12)]
    assert [x['level'] for x in r['topics']] == ['CS']*6+['KA']*3+['non-core']*2
    rows = [item for row in r['topics'] for item in [row, *row['children']]]
    assert len({x['id'] for x in rows}) == len(rows)
    partial = {x['id'] for x in rows if x['status'] == 'partial'}
    assert all(x['evidence'] or x.get('children') for x in rows if x['status'] == 'partial')
    assert partial == {'2','3','3.a','4','4.a','4.c','5','5.b','7','8'}
    assert all(x['status'] in ('partial','unmapped') for x in rows)
    assert [x['id'] for x in r['illustrative_outcomes']] == ['1','2','3','4']
    assert [x['status'] for x in r['illustrative_outcomes']] == ['partial','partial','partial','partial']
    assert r['turing_review'] == 'docs/assessments/university-ai-turing-test-2026-12-16.json'
    assert r['boundary'] == {'coverage_percentage':None,'student_attainment':False,
                              'other_units_reviewed':False,'shared_source_counted_once':True}
    assert r['activity'] == {'scenarios':4,'answer_combinations':48,'browser_local':10,
                             'browser_test':'tests/browser/university-ai-agent-environments.spec.js'}
    resources=lesson_resources(ROOT,PAGE)-{'ai/uni/assets/rational-behavior-model.js','ai/uni/assets/rational-behavior.js','ai/uni/assets/rational-behavior.css'}
    original=before_rational_behavior((ROOT/PAGE).read_text()).encode()
    assert r['resources'] == {p:(hashlib.sha256(original).hexdigest() if p==PAGE else digest(p)) for p in sorted(resources)}
    assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4463,
        'configuration_skipped':15,'development_pages_loaded':427,'release_pages_loaded':427}
    assert [image['width'] for image in r['images']] == [1280, 320]
    for image in r['images']:
        path = f"docs/assessments/evidence/agent-environments-{image['width']}.png"
        data = local_file(ROOT, path).read_bytes()
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        assert data[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I', data[16:20])[0] == image['pixel_width']
    if 'publication' in r:
        pub = r['publication']
        assert len(pub['revision']) == 40 and pub['actions_run'] == 49644730658
        assert pub['successful_jobs'] == 7 and pub['site_files_modified'] is False
        assert pub['verified_public_resources'] == 143 and pub['matching_public_resources'] == len(r['resources'])
        assert pub['normal_public_browser_passed'] == 4
    return True


if __name__ == '__main__':
    check()
    print('University AI: bounded source mapping and runtime resources checked.')
