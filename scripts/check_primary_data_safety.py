"""Check bounded data-safety learning evidence and its prior page."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_primary_safety_history import previous_sharing_page
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/primary-information-data-safety-2026-12-15.json'
SOURCE = 'docs/assessments/primary-information-encoding-2026-12-15.json'
PRIOR = 'docs/assessments/primary-safe-sharing-materials-2026-12-12.json'
PAGE = 'computer/primary/safe-sharing.html'
SOURCES = {
    'PIPL': ('https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm', 'law', 60221,
             '50b62bb9868648fe0417d8757a8cff62641eba6d879403f363d771f8c6d3acff'),
    'DSL': ('https://www.beijing.gov.cn/zhengce/zhengcefagui/202106/t20210611_2411285.html', 'law', 42072,
            '7363ac5445f1c6edbadbc17d06b2d93a8902ecd5fa93e4dc7a3da8f62f8ff67a'),
    'autonomy': ('https://www.cac.gov.cn/2019-03/19/c_1124251732.htm', 'commentary', 15542,
                 '2f70b6387552808ac97ad66351e063438892c5de46563c450a835b3c35e42bf4'),
}


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_safety(review=None):
    r = read() if review is None else review
    assert r['id'] == 'CE25-IT-PRIMARY-DATA-SAFETY'
    assert (r['source_record'], r['source_record_sha256']) == (SOURCE, digest(SOURCE))
    assert (r['prior_activity_record'], r['prior_activity_record_sha256']) == (PRIOR, digest(PRIOR))
    source = json.loads(local_file(ROOT, SOURCE).read_text(encoding='utf-8'))
    prior = json.loads(local_file(ROOT, PRIOR).read_text(encoding='utf-8'))
    assert source['content'][4]['order'] == 5 and source['academic']['paragraphs'] == 1
    assert r['source_locator'] == {'grade_band': '3–4', 'module': '数据与编码', 'content_order': 5,
        'academic_paragraphs': 1, 'printed_pages': [24, 25], 'pdf_pages': [27, 28]}
    assert set(r['sources']) == set(SOURCES)
    for key, (url, role, size, sha) in SOURCES.items():
        item = r['sources'][key]
        assert (item['url'], item['role'], item['bytes'], item['sha256'], item['http_status']) == (url, role, size, sha, 200)
        assert item['scope']
    old = previous_sharing_page(local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == prior['loaded_sha256'][PAGE] == hashlib.sha256(old).hexdigest()
    assert r['activity'] == {'page': PAGE, 'fields': ['group', 'count'], 'audience': 'teacher',
        'incident': 'restrict-and-tell', 'platform_evidence': 'permissions-export-restore',
        'conclusion': 'limited-control', 'real_personal_data': False, 'progress_changed': False}
    assert r['resources'] == {p: digest(p) for p in lesson_resources(ROOT, PAGE)}
    assert r['browser_test'] == 'tests/browser/primary-data-safety.spec.js'
    assert (r['local_browser_passed'], r['sharing_combinations'], r['platform_combinations']) == (6, 144, 9)
    assert [i['viewport_width'] for i in r['images']] == [1280, 320]
    for image in r['images']:
        path = 'docs/assessments/evidence/data-safety-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 960, 320: 296}[image['viewport_width']]
    assert r['national_denominator'] is None and r['coverage_percentage'] is None and r['student_attainment'] is None
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4363,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {
        'revision': 'c00db949e61195a4328f898e322670ad5b1239bc', 'actions_run': '49476723452',
        'successful_jobs': 7, 'site_files_modified': False,
        'matching_public_resources': 7, 'normal_public_browser_passed': 4,
    }
    return True


if __name__ == '__main__':
    check_safety()
    print('Primary data safety: sources, historical page, bounded decisions and visual evidence checked.')
