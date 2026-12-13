"""Keep the first-stage maths source units and their separate material maps in step."""

import json
from pathlib import Path
from check_primary_math_abacus_evidence import check_abacus_evidence

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'docs/assessments/primary-math-numbers-ce25-source-2026-12-12.json'
MAP = ROOT / 'docs/plans/curriculum-crosswalks/primary-math-grade12-number-operations-ce25.json'


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def check_number_scope(source, content, academic):
    pages = source['pages']
    assert pages['primary_stages'] == [[1, 2], [3, 4], [5, 6]]
    assert [domain['first_printed_page'] for domain in pages['domains']] == [17, 27, 36, 42]
    assert pages['stage_one_algebra'] == [
        {'topic': '数与运算', 'content': {'page': 18, 'numbers': [1, 2, 3, 4, 5, 6]},
         'academic': {'page': 19, 'paragraphs': 2}},
        {'topic': '数量关系', 'content': {'page': 19, 'numbers': [1, 2]},
         'academic': {'page': 19, 'paragraphs': 2}},
    ], '两个主题的来源编号和学业段须分别登记'
    assert (pages['quality']['table'], pages['quality']['stage_one_page'], pages['quality']['paragraphs']) == (3, 81, 3)
    for edition, count, offset in [('current', 186, 3), ('historical', 189, 7)]:
        ref = source[edition]
        assert (ref['pdf_pages'], ref['printed_to_file_offset']) == (count, offset)
        assert all(p + offset in ref['observed_file_pages'] for p in [18, 19, 99, 100, 101, 102])
    assert content['id'] == 'CE25-MATH-G12-NUM'
    for data, count, page in [(content, 6, 18), (academic, 2, 19)]:
        rows = data['requirements']
        assert [row['id'] for row in rows] == [f"{data['id']}-{i}" for i in range(1, count + 1)]
        assert all(row['printed_pages'] == [page] and row['module'] == '第一学段／数与代数／数与运算' for row in rows)
        assert data['source_url'] == source['current']['url']
        assert data['coverage_percentage'] is None and data['global_stage_mapping_complete'] is False
    assert academic['non_additive_with'] == content['id']


def check_primary_math_numbers():
    academic = MAP.with_name(MAP.stem + '-academic.json')
    check_number_scope(read(SOURCE), read(MAP), read(academic))
    check_abacus_evidence()


if __name__ == '__main__':
    check_primary_math_numbers()
