"""Check the dated source review without promoting third-party units to official requirements."""

import json
from pathlib import Path

ASSESSMENTS = Path(__file__).resolve().parents[1] / 'docs/assessments'
SOURCE = ASSESSMENTS / 'primary-information-sources-2026-12-12.json'
ACTIVITIES = ASSESSMENTS / 'primary-information-activities-2026-12-12.json'


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def check_sources(source):
    current = source['current']
    assert current['directly_reviewed_primary_file_pages'] == []
    assert current['current_official_content_denominator'] is None
    assert current['current_material_statuses'] == []
    historical = source['historical']
    assert historical['sha256'] == '065f9df22d35da8813508c23782c7853dab3c54e34f552a627f8dd1698fa1e01'
    assert (historical['pdf_pages'], historical['body_printed_to_file_offset']) == (74, 7)
    assert [s['grade_band'] for s in historical['stages']] == ['1–2', '3–4', '5–6']
    counts = []
    for index, stage in enumerate(historical['stages'], 1):
        modules = stage['modules']
        counts.append([len(module['content']) for module in modules])
        for number, module in enumerate(modules, 1):
            for ordinal, item in enumerate(module['content'], 1):
                assert item['id'] == f'CE22-IT-L{index}-M{number}-{ordinal:02d}'
                assert item['order'] == ordinal and item['focus']
            assert module['academic']['paragraphs'] == 1
            for page in module['content_printed_pages'] + module['academic']['printed_pages']:
                assert page + 7 in historical['reviewed_file_pages']
        assert len(stage['interdisciplinary']['scenes']) == 4
        assert stage['quality'] == {'table': 5, 'printed_page': 45, 'entries': 1}
    assert counts == [[6, 6], [8, 7], [5, 6]]
    assert historical['summary'] == {
        'numbered_content': 38, 'academic_paragraphs': 6,
        'interdisciplinary_scenes': 12, 'stage_quality_entries': 3,
    }
    groups = source['secondhand']['groups']
    assert [(s['third_party_groups'], s['module_indicators'], s['interdisciplinary_indicators']) for s in groups] == [
        (3, 12, 4), (7, 15, 4), (7, 11, 4),
    ]
    assert source['secondhand']['reordered_example']['compared_historical_locator'] == 'CE22-IT-L3-M1-04'


def check_activities(material):
    assert material['current_curriculum_coverage'] is None
    assert material['environment'] == 'published' and not material['errors']
    files = {row['path'] for row in material['assets']}
    primary = {f'computer/primary/{name}' for name in material['primary_topics']}
    assert len(primary) == 5
    adjacent = {'ai/primary/feature-classification-lab.html', 'computer/middle/webpage-publishing.html'}
    rows = material['flows']
    assert len(rows) == 14
    assert {(f['width'], f['file']) for f in rows} == {(w, p) for w in [320, 1280] for p in primary | adjacent}
    for flow in rows:
        assert flow['before'] == flow['after'] == material['observation_revision']
        assert flow['normalNative'] and not flow['faultInjection']
        assert flow['file'] in flow['resources'] and set(flow['resources']) <= files
        if flow['key'] == 'robot':
            trial = flow['observed']
            assert trial['pupilCorrection'] != trial['afterReset'] == trial['default']
            assert '修改路线后重置' in trial['failed'] and '抵达目标' in trial['success']
    pictures = material['images']
    assert len(pictures) == len({p['file'] for p in pictures}) == 16
    assert all(p['actually_viewed'] and p['review'] and len(p['sha256']) == 64 for p in pictures)


def check_primary_information():
    check_sources(read(SOURCE))
    check_activities(read(ACTIVITIES))


if __name__ == '__main__':
    check_primary_information()
