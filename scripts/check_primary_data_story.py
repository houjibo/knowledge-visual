"""Check the selected CE25 data-story activity and its publication history."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_primary_story_history import previous_data_check_page
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/primary-information-data-story-2026-12-15.json'
SOURCE = 'docs/assessments/primary-information-encoding-2026-12-15.json'
PRIOR = 'docs/assessments/primary-information-check-digits-2026-12-15.json'
PAGE = 'computer/primary/encoding-rules.html'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_story(review=None):
    r = read() if review is None else review
    assert r['id'] == 'CE25-IT-PRIMARY-DATA-STORY'
    assert (r['source_record'], r['source_record_sha256']) == (SOURCE, digest(SOURCE))
    assert (r['prior_activity_record'], r['prior_activity_record_sha256']) == (PRIOR, digest(PRIOR))
    source = json.loads(local_file(ROOT, SOURCE).read_text(encoding='utf-8'))
    prior = json.loads(local_file(ROOT, PRIOR).read_text(encoding='utf-8'))
    assert source['content'][5]['order'] == 6 and source['interdisciplinary'][2]['title'] == '用数据讲故事'
    assert source['academic']['paragraphs'] == 1 and source['scope']['quality_table'] == 5
    assert r['source_locator'] == {'grade_band': '3–4', 'module': '数据与编码', 'content_order': 6,
        'academic_paragraphs': 1, 'interdisciplinary_order': 3, 'quality_table': 5,
        'printed_pages': [24, 25, 27], 'pdf_pages': [27, 28, 30]}
    assert r['previous_revision'] == prior['publication']['revision']
    previous = previous_data_check_page(local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == prior['resources'][PAGE] == hashlib.sha256(previous).hexdigest()
    assert r['activity'] == {'page': PAGE, 'records': 15, 'days': 5, 'counts': [2, 4, 5, 3, 1],
        'chart': 'horizontal-bar-zero-baseline', 'comparison': [2, 4, 4],
        'claim_scope': 'observed-week-only', 'real_collection': False, 'progress_changed': False}
    assert sum(r['activity']['counts']) == 15
    assert r['resources'] == {p: digest(p) for p in lesson_resources(ROOT, PAGE)}
    assert r['browser_test'] == 'tests/browser/primary-data-story.spec.js'
    assert (r['local_browser_passed'], r['count_vectors'], r['comparisons']) == (4, 7776, 194400)
    assert [i['viewport_width'] for i in r['images']] == [1280, 320]
    for image in r['images']:
        path = 'docs/assessments/evidence/data-story-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 960, 320: 296}[image['viewport_width']]
    assert r['national_denominator'] is None and r['coverage_percentage'] is None and r['student_attainment'] is None
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4357,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {
        'revision': '386cf5175b46b2840d9a3222e74bc7e9547bbb52', 'actions_run': '49470627860',
        'successful_jobs': 7, 'site_files_modified': False,
        'matching_public_resources': 9, 'normal_public_browser_passed': 2,
    }
    return True


if __name__ == '__main__':
    check_story()
    print('Primary data story: source, historical page, activity and visual evidence checked.')
