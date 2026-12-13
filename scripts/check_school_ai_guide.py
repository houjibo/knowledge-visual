"""Check the 2025 general AI guide index and its dated primary material review."""
from hashlib import sha256
import json
from pathlib import Path
from check_high_ai_guide_evidence import check_high_ai_guide

ROOT = Path(__file__).resolve().parents[1]
RECORD = ROOT / 'docs/assessments/school-ai-guide-primary-materials-2026-12-12.json'
DIMENSIONS = ['cognition', 'skills', 'thinking', 'values']
# Each digest binds four paragraph hashes independently matched in both publications.
PARAGRAPH_GROUPS = {
    'primary': '652f6b7f80156d4bbaa06b26541447c310deef28ef2efc28d0ef241e5713ccab',
    'middle': '47d2288729377084a6c9d3d8018c4f3ea1c2d0547eececfd04162eeb713e502b',
    'high': 'c3e00efbffba4bc5eeb1d80331fd7b611c454f6f0b34c8ca610c885676b6ef68',
}


def read_record():
    return json.loads(RECORD.read_text())


def check(record):
    assert record['kind'] == 'general AI education guide' and record['edition'] == 2025
    assert record['section'] == '三、培养目标' and record['issuer'] == '教育部基础教育教学指导委员会'
    assert record['national_curriculum_denominator'] is None and record['student_attainment'] is None
    publications = record['publications']
    assert set(publications) == {'society', 'education-bureau', 'release'}
    assert publications['society']['url'] == 'https://www.cse.edu.cn/index/detail.html?category=31&id=4240'
    assert '通识教育指南' in publications['education-bureau']['title']
    assert '两项指南' in publications['release']['title']
    assert [publications[n]['date'] for n in ('society', 'education-bureau', 'release')] == [
        '2025-05-12', '2025-06-30', '2025-05-15']
    assert set(record['paragraphs']) == set(PARAGRAPH_GROUPS)
    for stage, expected in PARAGRAPH_GROUPS.items():
        rows = record['paragraphs'][stage]
        assert [r['dimension'] for r in rows] == DIMENSIONS
        assert all(r['id'] == f"AI25-{stage.upper()}-{r['dimension'].upper()}" and r['summary'] for r in rows)
        assert sha256(''.join(r['paragraph_sha256'] for r in rows).encode()).hexdigest() == expected

    materials = record['materials']
    rows = record['primary_review']
    assert [r['dimension'] for r in rows] == DIMENSIONS
    assert record['comparison_only'] == ['labels'] and materials['labels']['stage'] == 'middle'
    for row in rows:
        assert row['open'] and row['observation']
        for name in row['direct']:
            m = materials[name]
            assert (m['subject'], m['stage'], m['role']) == ('ai', 'primary', 'direct')
            assert m['page'].startswith('ai/primary/')
        for name in row['same_stage_support']:
            m = materials[name]
            assert (m['subject'], m['stage'], m['role']) == ('computer', 'primary', 'same-stage support')
            previous = json.loads((ROOT / m['observation_record']).read_text())
            observations = previous['native']['flows']
            assert {f['width'] for f in observations} == {320, 1280}
            assert all(f['file'] == m['page'] and f['before'] == f['after'] == m['observed_revision']
                       for f in observations)
    assert record['middle_and_high_material_review'] == 'not audited against the eight guide paragraphs'
    flows = record['public_flows']
    assert len(flows) == 4 and {(f['kind'], f['width']) for f in flows} == {
        (k, w) for k in ('fruit', 'labels') for w in (320, 1280)}
    for flow in flows:
        assert flow['normalNative'] and not flow['faultInjection']
        assert flow['before'] == flow['after'] == record['observed_public_revision']
        assert flow['file'] == materials[flow['kind']]['page']
        assert flow['geometry'] == {'viewport': flow['width'], 'rootScroll': flow['width']}
        assert all(record['loaded_sha256'][f['path']] == f['sha256'] for f in flow['loaded'])
        observed = flow['observed']
        if flow['kind'] == 'fruit':
            assert (observed['trainingCount'], observed['practiceCount']) == (6, 4)
            assert observed['priorIdenticalDrawings'] == [[3], [5], [1], [4, 6]]
            assert '正确 2/4' in observed['colour'] and '正确 4/4' in observed['shape']
        else:
            assert observed['originalPrediction'] == '暂时无法判断'
            assert observed['correctedPrediction'] == '预测类别甲' and observed['excludedCount'] == '3 / 4'


if __name__ == '__main__':
    check(read_record())
    check_high_ai_guide()
    print('AI25 guide: three stages and four dimensions, with four dated primary/comparison observations.')
