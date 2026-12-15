"""Check the bounded collision lesson and the previous catalysis evidence."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_university_collision_history import previous_catalysis_page, SNAPSHOT
from check_university_rate_history import collision_resources

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/university-chemistry-collision-2026-12-15.json'
PRIOR = 'docs/assessments/university-chemistry-catalysis-2026-12-15.json'
PAGE = 'chemistry/uni/kinetics.html'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_collision(review=None):
    r = read() if review is None else review
    assert r['id'] == 'UNI-CHEM-COLLISION-SELECTED'
    assert r['source'] == {'url': 'https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory',
        'http_status': 200, 'bytes': 341543,
        'sha256': 'cc9f5bc754e5c0f55f175e840e298a6533bf741381b928cd04858e34484f927f',
        'scope': '碰撞取向、能量与活化能的简化解释'}
    assert (r['prior_record'], r['prior_record_sha256']) == (PRIOR, digest(PRIOR))
    prior = json.loads(local_file(ROOT, PRIOR).read_text(encoding='utf-8'))
    assert r['previous_revision'] == prior['publication']['revision']
    assert (r['snapshot'], r['snapshot_sha256']) == (SNAPSHOT, digest(SNAPSHOT))
    old = previous_catalysis_page(ROOT, local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == prior['resources'][PAGE] == hashlib.sha256(old).hexdigest()
    assert r['activity'] == {'page': PAGE, 'energies': [30,45,55,60,65,75,90],
        'aligned': [True,False,True,True,True,False,True], 'thresholds': [40,60,80],
        'threshold_60_effective': ['D','E','G'], 'threshold_rule': 'energy-at-least-and-aligned',
        'real_rate_inferred': False, 'progress_changed': False}
    a = r['activity']
    assert [chr(65+i) for i,(energy,aligned) in enumerate(zip(a['energies'],a['aligned'])) if energy >= 60 and aligned] == a['threshold_60_effective']
    assert r['resources'] == collision_resources(ROOT, PAGE, lesson_resources(ROOT, PAGE))
    assert r['browser_test'] == 'tests/browser/university-chemistry-collision.spec.js'
    assert (r['local_browser_passed'], r['related_browser_passed'], r['model_selections']) == (6,6,1152)
    assert [i['viewport_width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = 'docs/assessments/evidence/collision-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280:1160,320:280}[image['viewport_width']]
    assert r['national_denominator'] is None and r['course_coverage_percentage'] is None and r['student_attainment'] is None
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4369,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {
        'revision': '6bba1e6dfc47ddbaf511d91a806844c8f563da4d', 'actions_run': '49481546512',
        'successful_jobs': 7, 'site_files_modified': False, 'matching_public_resources': 7,
        'normal_public_browser_passed': 4, 'verified_public_resources': 143,
    }
    return True


if __name__ == '__main__':
    check_collision()
    print('University collision theory: source, history, bounded model and visual evidence checked.')
