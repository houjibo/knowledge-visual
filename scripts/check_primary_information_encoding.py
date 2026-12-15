"""Check the selected CE25 encoding source and bounded learning evidence."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_primary_encoding_history import historical_resources

ROOT = Path(__file__).resolve().parents[1]
REVIEW = 'docs/assessments/primary-information-encoding-2026-12-15.json'
PAGE = 'computer/primary/encoding-rules.html'
FOCUS = ['用数字或字母表示信息', '结合场景理解编码用途', '建立唯一标识并理解长度与信息量',
         '编码解码及存储传输中的校验', '数据安全、自主可控与法律',
         '组织和可视化数据支持观点', '用数据描述规律与预测']
SCENES = ['在线学习小能手', '自我管理小管家', '用数据讲故事', '用编码描述秩序']


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read():
    return json.loads(local_file(ROOT, REVIEW).read_text(encoding='utf-8'))


def check_encoding(review=None):
    r = read() if review is None else review
    assert r['id'] == 'CE25-IT-PRIMARY-ENCODING-SELECTED'
    source = r['source']
    assert source['title'] == '义务教育信息科技课程标准 日常修订版（2022年版2025年修订）'
    assert source['listing'] == {
        'url': 'https://fxzx.qpedu.cn/jhzx/kcjs/kcbz/511631.htm', 'http_status': 200,
        'bytes': 7322, 'sha256': 'dfdebd98760b6fc46074d74bb7d4c0f36767db047d28f230cd8306990ac736cf'}
    assert source['attachment'] == {
        'url': 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180409032.pdf',
        'http_status': 200, 'bytes': 35604848,
        'sha256': 'bf3eebf2fea614b2a6f80d1e284862cec0230547fdc3bd9080f3aa251d269914', 'pdf_pages': 70}
    assert source['national_issuer_byte_identity_verified'] is False
    assert source['printed_to_pdf_offset'] == 3
    assert source['reviewed_pdf_pages'] == [1, 3, 26, 27, 28, 29, 30, 48]
    assert r['scope'] == {'grade_band': '3–4', 'module': '数据与编码',
        'content_printed_pages': [23, 24], 'academic_printed_pages': [24, 25],
        'interdisciplinary_printed_pages': [26, 27], 'quality_table': 5,
        'quality_printed_page': 45, 'whole_primary_curriculum_reviewed': False}
    assert r['content'] == [{'order': i + 1, 'focus': f, 'activity_status': 'partial' if i < 4 else 'not-assessed'}
                            for i, f in enumerate(FOCUS)]
    assert r['academic']['paragraphs'] == 1 and r['academic']['activity_status'] == 'partial'
    assert r['interdisciplinary'] == [
        {'order': i + 1, 'title': s, 'activity_status': 'partial' if i == 3 else 'not-assessed'}
        for i, s in enumerate(SCENES)]
    assert r['quality'] == {'stage_entries': 1, 'activity_status': 'partial'}
    assert r['activity'] == {'page': PAGE, 'groups': 2, 'books_per_group': 3, 'code_length': 2,
        'possible_codes': 6, 'schemes': ['letters', 'numbers'], 'completion': 'valid-encoding-and-decoding'}
    assert r['resources'] == historical_resources(ROOT, PAGE, lesson_resources(ROOT, PAGE)), 'published encoding resources changed beyond the additive exercise'
    assert r['browser_test'] == 'tests/browser/primary-encoding-rules.spec.js' and r['local_browser_passed'] == 6
    assert [i['viewport_width'] for i in r['images']] == [1280, 320]
    for image in r['images']:
        path = 'docs/assessments/evidence/encoding-rules-' + str(image['viewport_width']) + '.png'
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 960, 320: 296}[image['viewport_width']]
    assert r['full_check'] == {'command': 'npm run check', 'exit': 0, 'browser_passed': 4343,
        'configuration_skipped': 15, 'development_pages_loaded': 425, 'release_pages_loaded': 425}
    assert r['publication'] == {'revision': '7a040402e7ddd12d882d24675d0f353aaf43f795',
        'actions_run': '49453036941', 'successful_jobs': 7, 'site_files_modified': False,
        'matching_public_resources': 7, 'normal_public_browser_passed': 4}
    assert r['national_denominator'] is None and r['coverage_percentage'] is None and r['student_attainment'] is None
    return True


if __name__ == '__main__':
    check_encoding()
    print('Primary information technology: selected CE25 encoding scope and evidence checked.')
