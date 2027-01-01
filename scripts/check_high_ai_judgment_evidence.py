"""Check the bounded high-school AI guide review and judgment activity."""
import hashlib
import json
from pathlib import Path
import struct

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_school_ai_guide import check as check_guide
from check_classification_stump_history import previous_page
from train_test_progressive_disclosure_history import before_train_test_progressive_disclosure

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
REVIEW = 'docs/assessments/high-ai-judgment-tradeoffs-2026-12-15.json'
PAGES = {
    'classifier': 'ai/high/classifier-lab.html',
    'training': 'ai/high/train-test-generalization.html',
    'threshold': 'ai/high/threshold-errors.html',
    'genai': 'computer/high/genai-responsible-use.html',
    'dialogue': 'computer/high/ai-system-dialogue.html',
}
DIMENSIONS = ['cognition', 'skills', 'thinking', 'values']
DIRECT = [[], ['classifier', 'training', 'threshold'], ['threshold'], ['threshold']]
SUPPORT = [['genai', 'dialogue'], [], ['dialogue'], ['genai']]


def read(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check_judgment(review=None, source=None):
    review = read(REVIEW) if review is None else review
    source = read(SOURCE) if source is None else source
    check_guide(source)
    assert review['source_review'] == SOURCE and review['source_record_sha256'] == digest(SOURCE)
    assert (review['stage'], review['source_section']) == ('high', '三、培养目标')
    assert review['source_paragraphs'] == [row['id'] for row in source['paragraphs']['high']]
    assert set(review['materials']) == set(PAGES)
    for key, page in PAGES.items():
        material = review['materials'][key]
        assert material['page'] == page and material['subject'] == ('ai' if key in ('classifier', 'training', 'threshold') else 'computer')
        assert material['action'].strip()
    rows = review['dimensions']
    assert [r['dimension'] for r in rows] == DIMENSIONS
    for row, dimension, direct, support in zip(rows, DIMENSIONS, DIRECT, SUPPORT):
        assert row['id'] == 'AI25-HIGH-' + dimension.upper()
        assert row['direct'] == direct and row['same_stage_support'] == support
        assert row['status'] == ('partial' if direct else 'unmapped')
        assert row['evidence'].strip() and row['gap'].strip()
    expected = {p: digest(p) for page in PAGES.values() for p in lesson_resources(ROOT, page)}
    for asset in ('classification-stump-model.js', 'classification-stump.js', 'classification-stump.css'):
        expected.pop('ai/high/assets/' + asset)
    expected[PAGES['classifier']] = hashlib.sha256(previous_page(local_file(ROOT, PAGES['classifier']).read_bytes())).hexdigest()
    assert expected[PAGES['classifier']] == '30da5ed12fab0481c8f17859ca9d69aea382577fc1d9019aa68e08ab4189ea89'
    expected[PAGES['training']] = hashlib.sha256(before_train_test_progressive_disclosure(local_file(ROOT, PAGES['training']).read_bytes())).hexdigest()
    assert expected[PAGES['training']] == 'a5ee9770659de5a497f40532ea9c39a8d3319184c02ca8f726a46bb4eb098233'
    assert review['resources'] == expected
    activity = review['activity']
    assert activity['page'] == PAGES['threshold']
    for threshold, expected_review, expected_missed in [(4, 9, 1), (9, 4, 3)]:
        defects = {3, 5, 7, 9, 11, 12}
        marked = [score for score in range(1, 13) if score >= threshold]
        missed = [score for score in defects if score < threshold]
        assert activity[f'threshold_{threshold}'] == {'review': len(marked), 'missed': len(missed)}
        assert (len(marked), len(missed)) == (expected_review, expected_missed)
    assert activity['capacity'] == 6 and activity['excess'] == 9 - 6 and activity['remaining'] == 6 - 4
    assert activity['pilot'] == 'local-review' and activity['progress_awarded'] is False
    assert review['browser_test'] == 'tests/browser/high-ai-judgment-tradeoffs.spec.js'
    assert (review['local_browser_passed'], review['related_browser_passed']) == (6, 48)
    assert [i['width'] for i in review['images']] == [1280, 320]
    for image in review['images']:
        path = f"docs/assessments/evidence/high-ai-judgment-{image['width']}.png"
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I', header[16:20])[0] == image['pixel_width'] == {1280: 960, 320: 296}[image['width']]
    assert review['national_curriculum_denominator'] is None and review['student_attainment'] is None
    assert review['real_deployment_verified'] is False
    assert review['publication'] == {'revision': '81817439d6e52c80d6740ec3a3cf3a47e79e574e', 'actions_run': '49441605595', 'successful_jobs': 7, 'site_files_modified': False, 'matching_public_resources': 15, 'normal_public_browser_passed': 4}
    return True


if __name__ == '__main__':
    check_judgment()
    print('High AI guide: four separate paragraphs, bounded materials and pilot decisions checked.')
