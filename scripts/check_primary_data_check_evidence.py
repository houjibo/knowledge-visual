"""Check bounded CE25 data-check evidence and the earlier published page."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_primary_encoding_history import previous_encoding_page
from check_primary_story_history import data_check_resources
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/primary-information-check-digits-2026-12-15.json'
SOURCE = 'docs/assessments/primary-information-encoding-2026-12-15.json'
PAGE = 'computer/primary/encoding-rules.html'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_data_check(review=None):
    r = read() if review is None else review
    assert r['id'] == 'CE25-IT-PRIMARY-CHECK-DIGITS'
    assert r['source_record'] == SOURCE and r['source_record_sha256'] == digest(SOURCE)
    source = json.loads(local_file(ROOT, SOURCE).read_text(encoding='utf-8'))
    assert r['source_locator'] == {'grade_band': '3–4', 'module': '数据与编码', 'content_order': 4, 'academic_paragraphs': 1}
    assert source['content'][3]['order'] == 4 and source['academic']['paragraphs'] == 1
    assert r['previous_revision'] == source['publication']['revision']
    previous = previous_encoding_page(local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == source['resources'][PAGE] == hashlib.sha256(previous).hexdigest()
    assert r['activity'] == {'page': PAGE, 'payload_digits': 3, 'check_digits': 1,
        'rule': 'sum-mod-10-complement',
        'rounds': ['single-payload-substitution', 'digit-transposition', 'check-digit-substitution'],
        'progress_scope': 'session-only', 'identity_verified': False}
    assert r['resources'] == data_check_resources(ROOT, PAGE, lesson_resources(ROOT, PAGE))
    assert r['browser_test'] == 'tests/browser/primary-data-check-digits.spec.js'
    assert (r['local_browser_passed'], r['related_encoding_browser_passed'], r['single_digit_mutations']) == (4, 6, 36000)
    assert [i['viewport_width'] for i in r['images']] == [1280, 320]
    for image in r['images']:
        path = 'docs/assessments/evidence/data-check-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 960, 320: 296}[image['viewport_width']]
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4347,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {'revision': 'a792571fe55c3c4f8823d92fa48b54876c3c1fe1',
        'actions_run': '49459822932', 'successful_jobs': 7, 'site_files_modified': False,
        'matching_public_resources': 7, 'normal_public_browser_passed': 6}
    assert r['national_denominator'] is None and r['coverage_percentage'] is None and r['student_attainment'] is None
    return True


if __name__ == '__main__':
    check_data_check()
    print('Primary data check: source, original page, bounded activity and visual evidence checked.')
