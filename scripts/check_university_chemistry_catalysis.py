"""Check the bounded catalysis lesson and its source and visual evidence."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_university_collision_history import catalysis_resources

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/university-chemistry-catalysis-2026-12-15.json'
PRIOR = 'docs/assessments/university-chemistry-mit-scope-2026-12-15.json'
PAGE = 'chemistry/uni/kinetics.html'
SOURCES = {
    'MIT-5.60-L34': (
        'https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/b14f5f0343f3aeaf31b015dd78bc8628_5_60_lecture34.pdf',
        68839, '727d9932a7cfa21e8063b3d9657fd8006510f224fd0bd46e7199744c733fc5ad'),
    'OpenStax-12.7': (
        'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis',
        357041, '17366befa5931d4494936451f467d2c1015920d3d5ffa0b75290db11f4741291'),
    'OpenStax-13.3': (
        'https://openstax.org/books/chemistry-2e/pages/13-3-shifting-equilibria-le-chateliers-principle',
        339219, 'd46a669d9ae05c771a8b82c4fbe7d25a9d260ce101c9e6f63e0d127669c38570'),
    'OpenStax-9.5': (
        'https://openstax.org/books/chemistry-2e/pages/9-5-the-kinetic-molecular-theory',
        327969, '6803fe0509e7c1d261896b7ec7807de0751c6dcde1321c83e787e823a5e49e68'),
}


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_catalysis(review=None):
    r = read() if review is None else review
    assert r['id'] == 'UNI-CHEM-CATALYSIS-SELECTED'
    assert set(r['sources']) == set(SOURCES)
    for key, (url, size, sha) in SOURCES.items():
        source = r['sources'][key]
        assert (source['url'], source['bytes'], source['sha256'], source['http_status']) == (url, size, sha, 200)
        assert source['scope']
    mit = r['sources']['MIT-5.60-L34']
    assert (mit['file_pages'], mit['printed_pages'], mit['pdf_pages']) == ([4, 5], [3, 4], 5)
    assert r['prior_scope_record'] == PRIOR and r['prior_scope_sha256'] == digest(PRIOR)
    prior = json.loads(local_file(ROOT, PRIOR).read_text(encoding='utf-8'))
    assert any(c['page'] == PAGE and c['review_status'] == 'not-reviewed' for c in prior['candidates'])
    assert r['activity'] == {
        'page': PAGE, 'delta': -40, 'uncatalyzed_forward': 80,
        'uncatalyzed_reverse': 120, 'catalyzed_forward': 50, 'catalyzed_reverse': 90,
        'temperature_fixed': True, 'real_rate_multiplier': None,
        'profile': 'illustrative-single-peak', 'ideal_gas_motion': True, 'progress_changed': False,
    }
    a = r['activity']
    assert a['uncatalyzed_forward'] - a['delta'] == a['uncatalyzed_reverse']
    assert a['catalyzed_forward'] - a['delta'] == a['catalyzed_reverse']
    assert r['resources'] == catalysis_resources(ROOT, PAGE, lesson_resources(ROOT, PAGE))
    assert r['browser_test'] == 'tests/browser/university-chemistry-catalysis.spec.js'
    assert (r['local_browser_passed'], r['model_profiles']) == (6, 5780)
    assert [i['viewport_width'] for i in r['images']] == [1280, 320]
    for image in r['images']:
        path = 'docs/assessments/evidence/catalysis-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 1160, 320: 280}[image['viewport_width']]
    assert r['national_denominator'] is None and r['course_coverage_percentage'] is None and r['student_attainment'] is None
    assert r['full_check'] == {
        'command': 'npm run check', 'exit': 0, 'browser_passed': 4353,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425,
    }
    assert r['publication'] == {
        'revision': '904f96187528b47f1aa3ceb00c96ba1ba9d7831a', 'actions_run': '49467084407',
        'successful_jobs': 7, 'site_files_modified': False,
        'matching_public_resources': 5, 'normal_public_browser_passed': 4,
    }
    return True


if __name__ == '__main__':
    check_catalysis()
    print('University catalysis: source, activity, resources and visual evidence checked.')
