"""Check selected MIT source scope and the bounded ideal-equilibrium activity."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/university-chemistry-mit-scope-2026-12-15.json'
PAGE = 'chemistry/uni/equilibrium.html'
SOURCE_URLS = {'5.111': 'https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/pages/syllabus/', '5.60': 'https://ocw.mit.edu/courses/5-60-thermodynamics-kinetics-spring-2008/pages/syllabus/', '5.12': 'https://ocw.mit.edu/courses/5-12-organic-chemistry-i-spring-2005/pages/syllabus/', '5.35': 'https://ocw.mit.edu/courses/5-35-introduction-to-experimental-chemistry-fall-2012/pages/syllabus/', '3.091': 'https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/pages/syllabus/', '5.111-L18': 'https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/pages/unit-iii-thermodynamics-chemical-equilibrium/lecture-18-introduction-to-chemical-equilibrium/'}
SOURCE_HASHES = {
    '5.111': 'a5e4ddb095179e9d5d6478e1ff8801e4ec07c10acfb26d8a89aa1bfded442815',
    '5.60': 'fbc29350c59e4581f0ba587f71b77a56a064d818f2adc6bcd0bf239fdc51ecda',
    '5.12': 'f538b5acce3616cc8c02188a25894105bb4be1f565f72d7fd926f3eb09bc139c',
    '5.35': '3b45dd549dfb8cf2d9532d9c2bf40cf795dc374808c0e2b0481b9bedbd5e478d',
    '3.091': 'd5460414b18e80e693755372d84ad989585e5f67792656f0b11054bd30f41cc4',
    '5.111-L18': '8e89e0786ec9036f6614bece59b8c5e71d9d1d47805fe7ffbaee494e950c77a6',
}
CANDIDATES = {
    'thermodynamics': ['5.60', '5.111'], 'equilibrium': ['5.111-L18', '5.60'],
    'kinetics': ['5.60', '5.111'], '04-structure': ['5.111'], '05-crystal': ['3.091'],
    'quantum-chemistry': ['5.111'], '06-acid-base': ['5.111'], '07-titration': ['5.111'],
    '08-organic-mechanism': ['5.12'], '09-spectroscopy': ['5.35'], '10-coordination': ['5.35'],
    'electrochem': [], 'applied-electrochem': [], 'colloid': [], 'polymer': ['3.091'],
    'stereochemistry': ['5.12'], 'phase-equilibrium': ['5.60'],
}


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check_equilibrium(review=None):
    review = read() if review is None else review
    assert review['id'] == 'UNI-CHEM-MIT-SELECTED'
    sources = review['sources']
    assert {key: source['sha256'] for key, source in sources.items()} == SOURCE_HASHES
    years = {'5.111': 'Fall 2014', '5.60': 'Spring 2008', '5.12': 'Spring 2005',
             '5.35': 'Fall 2012', '3.091': 'Fall 2010', '5.111-L18': 'Fall 2014'}
    for key, source in sources.items():
        assert source['url'] == SOURCE_URLS[key] and source['effective'] == source['url']
        assert source['http_status'] == 200 and source['bytes'] > 0
        assert source['year'] == years[key] and source['reviewed'].strip() and source['scope'].strip()
    candidates = review['candidates']
    assert {r['page'] for r in candidates} == {
        p.relative_to(ROOT).as_posix() for p in (ROOT / 'chemistry/uni').glob('*.html') if p.name != 'index.html'}
    assert len(candidates) == len(CANDIDATES)
    for row in candidates:
        slug = Path(row['page']).stem
        assert row['candidate_sources'] == CANDIDATES[slug]
        assert row['review_status'] == ('partial' if row['page'] == PAGE else 'not-reviewed')
    assert review['national_denominator'] is None and review['course_coverage_percentage'] is None
    assert review['student_attainment'] is None and review['complete_curriculum_mapping'] is False
    activity = review['activity']
    assert activity['page'] == PAGE and activity['source'] == '5.111-L18'
    assert (activity['fixed_entropy'], activity['rate_constant_sum'], activity['initial_total_concentration']) == (50, 1, 1)
    assert activity['direction_cases'] == ['forward', 'reverse', 'equilibrium'] and activity['progress_awarded'] is False
    assert review['resources'] == {p: digest(p) for p in lesson_resources(ROOT, PAGE)}
    assert review['browser_test'] == 'tests/browser/university-chemistry-equilibrium-model.spec.js'
    assert (review['local_browser_passed'], review['related_storage_browser_passed']) == (6, 26)
    assert [i['viewport_width'] for i in review['images']] == [1280, 320]
    for image in review['images']:
        path = f"docs/assessments/evidence/ideal-equilibrium-{image['viewport_width']}.png"
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 1240, 320: 296}[image['viewport_width']]
    assert review['publication'] == {'revision': '2f75edc06bae5a4732a7d25a8120abe9ecf35095', 'actions_run': '49445777062', 'successful_jobs': 7, 'site_files_modified': False, 'matching_public_resources': 4, 'normal_public_browser_passed': 4}
    return True


if __name__ == '__main__':
    check_equilibrium()
    print('University chemistry: MIT source scope and bounded equilibrium activity checked.')
