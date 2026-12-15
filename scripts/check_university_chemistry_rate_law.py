"""Check the selected rate-law exercise and its collision-history evidence."""
import hashlib
import json
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_university_rate_history import previous_collision_page, SNAPSHOT
from check_university_chemistry_collision import ROOT, PAGE, digest

REVIEW = 'docs/assessments/university-chemistry-rate-law-2026-12-15.json'
PRIOR = 'docs/assessments/university-chemistry-collision-2026-12-15.json'


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_rate_law(review=None):
    r = read() if review is None else review
    assert r['id'] == 'UNI-CHEM-RATE-LAW-SELECTED'
    assert r['source'] == {
        'url': 'https://openstax.org/books/chemistry-2e/pages/12-3-rate-laws',
        'http_status': 200, 'bytes': 370638,
        'sha256': '7283321b85d0f7c2a1df6e6b5562c57d80e5a92172b23201462462d5686ce3c4',
        'scope': '初始速率法、经验速率方程与速率常数单位',
    }
    assert r['integrated_source'] == {
        'url': 'https://openstax.org/books/chemistry-2e/pages/12-4-integrated-rate-laws',
        'http_status': 200, 'bytes': 397796,
        'sha256': '961aebe1df68628b783175463b5b7b9bd2ff13607f001cfe410b66b996b7dece',
        'scope': '单反应物零级、一级和二级积分规律及半衰期',
    }
    assert (r['prior_record'], r['prior_record_sha256']) == (PRIOR, digest(PRIOR))
    prior = json.loads(local_file(ROOT, PRIOR).read_text(encoding='utf-8'))
    assert r['previous_revision'] == prior['publication']['revision']
    assert (r['snapshot'], r['snapshot_sha256']) == (SNAPSHOT, digest(SNAPSHOT))
    old = previous_collision_page(ROOT, local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == prior['resources'][PAGE] == hashlib.sha256(old).hexdigest()
    assert r['activity'] == {
        'page': PAGE, 'experiments': [[0.1,0.1,0.02],[0.2,0.1,0.08],[0.1,0.2,0.04],[0.2,0.2,0.16]],
        'order_candidates': [0,1,2,3], 'orders': [2,1], 'k': 20,
        'k_unit': 'L2-mol-2-s-1', 'prediction_concentrations': [0.3,0.1],
        'predicted_rate': 0.18, 'experimental_confirmation': False, 'progress_changed': False,
    }
    a = r['activity']
    for x,y,rate in a['experiments']:
        assert abs(a['k']*x**a['orders'][0]*y**a['orders'][1]-rate) < 1e-10
    assert abs(a['k']*0.3**2*0.1-a['predicted_rate']) < 1e-10
    assert r['resources'] == {p: digest(p) for p in lesson_resources(ROOT, PAGE)}
    assert r['browser_test'] == 'tests/browser/university-chemistry-rate-law.spec.js'
    assert (r['local_browser_passed'], r['related_collision_passed'], r['related_catalysis_passed'], r['model_candidates']) == (8,6,6,16)
    assert [i['viewport_width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = 'docs/assessments/evidence/rate-law-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280:1160,320:280}[image['viewport_width']]
    assert r['national_denominator'] is None and r['course_coverage_percentage'] is None and r['student_attainment'] is None
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4377,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {
        'revision':'d55aab6828521770b72eb156e4fdbf221dedbf21','actions_run':'49486138507',
        'successful_jobs':7,'site_files_modified':False,'matching_public_resources':9,
        'normal_public_browser_passed':4,'verified_public_resources':143,
    }
    return True


if __name__ == '__main__':
    check_rate_law()
    print('University rate law: source, history, activity and visual evidence checked.')
