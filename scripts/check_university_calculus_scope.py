"""Check a university reference outline and a dated, limited material audit."""
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/university-calculus-sources-2026-12-13.json'
MATERIAL = 'docs/assessments/university-calculus-materials-2026-12-13.json'
SOURCE_SHA = 'ad2bd10114674ba4190864c4479821d863dd82871a4ff402d359d8b877bdd0ee'
ORGANIZATION_SHA = 'cd6057222132ab68602472d68a63038809c03d94d0b924d4494d272474fbe4c3'
OBSERVATION_SHA = '92b25be567a565d368f429aafbc08af954e29e144b41e02528dabe601f63f218'
FETCHES = {'syllabus': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/syllabus/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/syllabus/', 'sha256': 'fabb5a089ef6e0420f41aa1e1308c61462bf960fd59fc6e4f55ab1838775aafc', 'bytes': 103698}, 'unit1': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/', 'sha256': '950ab1ccc001a60f3c5769fc1dace3cd0eff49c63af3ed4107e48cd44a4d9df5', 'bytes': 96496}, 'unit2': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-2-applications-of-differentiation/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-2-applications-of-differentiation/', 'sha256': 'b2647e85753787131406b9ce421606bd32827f3daf026874c608d9e3d1dda360', 'bytes': 98036}, 'unit3': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-3-the-definite-integral-and-its-applications/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-3-the-definite-integral-and-its-applications/', 'sha256': '42ae33b9d05507b5127d94446dd3d9c3663def82580fa632e719134daa4c4cfb', 'bytes': 100097}, 'unit4': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-4-techniques-of-integration/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-4-techniques-of-integration/', 'sha256': '90d43c766292bffa6fd1d8b1123d5812b3e8e3e7275684a0ccc93dae47c587f3', 'bytes': 98528}, 'unit5': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-5-exploring-the-infinite/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/unit-5-exploring-the-infinite/', 'sha256': '09eb998a8fb514e4509c52183eebfe0b91a5918771cacdca5fb6c8f8d3341a0b', 'bytes': 94892}, 'session4': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-a-definition-and-basic-rules/session-4-limits-and-continuity/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-a-definition-and-basic-rules/session-4-limits-and-continuity/', 'sha256': '67622dab4b7925d29824d0c9307d1bb14a75b92b6fb8e695de91a7a57e033610', 'bytes': 97858}, 'session5': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-a-definition-and-basic-rules/session-5-discontinuity/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/1.-differentiation/part-a-definition-and-basic-rules/session-5-discontinuity/', 'sha256': '2b30684b58fc61afb8329498b91c078bb46581851ee0f54d4ce9327a6c26c5a7', 'bytes': 92616}, 'final': {'url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/final-exam/', 'final_url': 'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/pages/final-exam/', 'sha256': '73aaeb3897dd25a65638fa316323fa10d427d6598eb024f4ff1c22b4f3244855', 'bytes': 90703}, 'openstax-precise': {'url': 'https://openstax.org/books/calculus-volume-1/pages/2-5-the-precise-definition-of-a-limit', 'final_url': 'https://openstax.org/books/calculus-volume-1/pages/2-5-the-precise-definition-of-a-limit', 'sha256': 'a485f1e110bfb378651467b2d5cb55711e9ff7bb22772ac1da1613da2d2910f0', 'bytes': 500167}, 'openstax-continuity': {'url': 'https://openstax.org/books/calculus-volume-1/pages/2-4-continuity', 'final_url': 'https://openstax.org/books/calculus-volume-1/pages/2-4-continuity', 'sha256': '1c2ab6ba30ecff05a0cbebaa6bf2637ef42d034e60d6c7b31aac6bf7f848cc9a', 'bytes': 508018}}
LOADED = {'math/assets/js/common.js': '298d43d1358142a82d41f1c40f52ef154cc39de022cc72ed4c56b8a2c15cfbb9', 'math/assets/js/stage-directory-progress.js': 'e8abf61be68f73869fe36660bf97b118b68605e7c942199e0e7092ed6951e149', 'math/uni/assets/common.js': '167141fea42957484402291cbb8e1bc597050bf4c5b1da27549f10115bcbd11c', 'math/uni/assets/nav.js': '124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb', 'math/uni/index.html': '0c9d1d970456bb56f7721f569a8324a1f6a1968cd1858cca14f10b59dab31675', 'math/uni/limit.html': '2f3f4b0437a396059d73948708ce26457e9682019566875b89a3ccf43f8449e5'}
STRUCT_KEYS = ['units', 'parts', 'unit_exam_groups', 'final_group', 'sessions', 'core_concepts', 'course_goals', 'source_cautions']
OBSERVATION_KEYS = ['flows', 'image_reviews', 'narrow_semantics_probe', 'counterexamples', 'selected_session_audits', 'concept_audits', 'course_goal_audits', 'worked_example_audits']
PART_RANGES = [('U1.A',1,12),('U1.B',13,20),('U1.EXAM',21,22),('U2.A',23,28),('U2.B',29,33),('U2.C',34,40),('U2.EXAM',41,42),('U3.A',43,50),('U3.B',51,59),('U3.C',60,65),('U3.EXAM',66,67),('U4.A',68,73),('U4.B',74,79),('U4.C',80,84),('U4.EXAM',85,86),('U5.A',87,93),('U5.B',94,101)]


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def fingerprint(data, keys):
    return sha(json.dumps({key:data[key] for key in keys}, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode())


def check_source(data=None):
    data = json.loads((ROOT / SOURCE).read_text()) if data is None else data
    assert data.get('kind') == 'university-calculus-reference-source-organization', 'calculus source identity changed'
    assert data.get('national_curriculum_credit') is None and data.get('coverage_percentage') is None and data.get('global_stage_mapping_complete') is False, 'calculus source is not national coverage'
    course = data.get('course', {})
    assert (course.get('id'),course.get('as_taught'),course.get('lecture_recording_term'),course.get('problem_set_origin_term')) == ('MIT-18.01SC','Fall 2010','Fall 2007','Fall 2009'), 'calculus source chronology changed'
    assert course.get('prior_calculus_required') is False and course.get('prerequisites') == ['高中代数','三角学'] and course.get('textbook_required') is False and course.get('required_textbook') is None, 'calculus prerequisites/textbook changed'
    assert course.get('expected_hours') == 150 and course.get('hours_are_coverage_denominator') is False, 'calculus hours are not a denominator'
    assert data.get('counts') == dict(units=5,parts=13,unit_exam_groups=4,sessions_in_units=101,final_sessions=1,numbered_sessions=102), 'calculus organization counts changed'
    assert [n['source_key'] for n in data.get('units', [])] == ['U1','U2','U3','U4','U5'], 'calculus unit identity changed'
    assert [n['source_key'] for n in data.get('parts', [])] == [p for p,a,b in PART_RANGES if not p.endswith('EXAM')], 'calculus part identity changed'
    assert [n['source_key'] for n in data.get('unit_exam_groups', [])] == ['U1.EXAM','U2.EXAM','U3.EXAM','U4.EXAM'], 'calculus exam groups changed'
    sessions = data.get('sessions', [])
    assert [n.get('source_number') for n in sessions] == list(range(1,103)) and [n.get('source_key') for n in sessions] == [f'S{i:03}' for i in range(1,103)], 'calculus session omitted/duplicated'
    for parent, start, end in PART_RANGES:
        for row in sessions[start-1:end]:
            assert row['parent_key'] == parent and row['unit_key'] == parent[:2], 'calculus session parent changed'
    final = sessions[-1]
    assert final['parent_key'] == 'FINAL' and final['unit_key'] is None and final['role'] == 'final-exam-material' and data.get('final_group') == dict(source_key='FINAL',parent_key='MIT-18.01SC',unit_key=None,material_coverage_status=None), 'calculus final material was folded into a teaching part'
    for row in sessions:
        number = row['source_number']
        role = 'review' if number in (21,41,66,85) else 'unit-exam-material' if number in (22,42,67,86) else 'course-conclusion' if number==101 else 'final-exam-material' if number==102 else 'session-index'
        assert row['role'] == role, 'calculus session role changed'
        assert row['overview_read'] is (number in (4,5,102)) and row['video_watched'] is False and row['worked_pdf_read'] is False, 'calculus session reading scope changed'
    for group in ('units','parts','unit_exam_groups','sessions'):
        assert all(n.get('material_coverage_status') is None for n in data[group]), 'source organization has no material coverage claim'
    for group, prefix, count in [('core_concepts','C',2),('course_goals','G',10)]:
        assert [n.get('source_key') for n in data.get(group, [])] == [prefix+str(i) for i in range(1,count+1)] and all(n.get('attainment_status') is None for n in data[group]), 'calculus concepts/goals are not attainment'
    scope = data.get('organization_only_scope', {})
    assert scope.get('session_overviews_read') == ['S004','S005','S102'] and scope.get('selected_teaching_session_overviews_read') == ['S004','S005'], 'calculus selected reading scope changed'
    assert all(scope.get(k) is False for k in ('all_session_lectures_read','videos_watched','worked_examples_pdfs_read')), 'unread calculus content claimed read'
    fetches = data.get('source_fetches', [])
    assert len(fetches) == len(FETCHES) and {f.get('key') for f in fetches} == set(FETCHES), 'calculus fetch scope changed'
    for row in fetches:
        assert {k:row.get(k) for k in ('url','final_url','sha256','bytes')} == FETCHES[row['key']] and row.get('status') == 200 and row.get('tls_verification') == 'default verified context', 'calculus fetched body identity changed'
    assert data.get('organization_fingerprint_sha256') == fingerprint(data,STRUCT_KEYS) == ORGANIZATION_SHA, 'calculus source organization changed even after recomputing its fingerprint'
    return data


def check_calculus_material(data=None, bind_bytes=True):
    data = json.loads((ROOT / MATERIAL).read_text()) if data is None else data
    source = check_source()
    assert data.get('kind') == 'university-calculus-selected-material-review', 'calculus material identity changed'
    assert data.get('source') == dict(path=SOURCE,sha256=SOURCE_SHA) and sha((ROOT / SOURCE).read_bytes()) == SOURCE_SHA, 'calculus original source bytes changed'
    assert data.get('observation_revision') == 'd410a19e1629a584c7c428144206f12bd7b805c6', 'calculus observation identity changed'
    assert data.get('loaded_sha256') == LOADED, 'calculus dated runtime binding changed'
    if bind_bytes:
        for name, digest in LOADED.items():
            assert sha((ROOT / name).read_bytes()) == digest, 'calculus current lesson changed; new review required'
    for key in ('source_only_runtime_change','course_status_change','attainment_claim','global_stage_mapping_complete','known_defects_fixed'):
        assert data.get(key) is False, 'calculus scope does not claim repair or attainment'
    assert data.get('coverage_percentage') is None, 'calculus audit has no coverage denominator'
    selected = data.get('selected_session_audits', [])
    assert len(selected) == 2 and {r.get('source_key') for r in selected} == {'S004','S005'}, 'calculus selected material scope changed'
    source_rows = {r['source_key']:r for r in source['sessions']}
    for row in selected:
        original = source_rows[row['source_key']]
        assert (row.get('source_parent_key'),row.get('source_semantics')) == (original['parent_key'],original['paraphrase']), 'calculus own source meaning/parent changed'
        assert row.get('status') == 'partial' and row.get('evidence') == ['math/uni/limit.html'] and all(isinstance(row.get(k),str) and row[k].strip() for k in ('observed','gap')), 'calculus partial material boundary changed'
    for field, keys in [('concept_audits',['C1','C2']),('course_goal_audits',['G'+str(i) for i in range(1,11)]),('worked_example_audits',['S004:worked-example','S005:worked-example'])]:
        rows = data.get(field, [])
        assert [r.get('source_key') for r in rows] == keys and all(r.get('status') == 'unmapped' for r in rows), 'calculus unaudited concepts/goals/examples upgraded'
    assert all(r.get('pdf_read') is False for r in data['worked_example_audits']), 'calculus unread example claimed read'
    cases = data.get('counterexamples', {})
    endpoint = cases.get('open_endpoint', {})
    assert (endpoint.get('x0'),endpoint.get('limit'),endpoint.get('epsilon'),endpoint.get('delta'),endpoint.get('mathematical_condition_holds'),endpoint.get('observed_ui_accepts')) == (1,2,.5,.5,True,False) and endpoint.get('error_identity') == '|f(x)−2|=|x−1|', 'calculus strict endpoint counterexample changed'
    repeat = cases.get('repeated_first', {})
    assert repeat == dict(total_questions=8,distinct_questions=1,correct_clicks=5,theme_mark_saved=True,feedback_after_click='',resolved=False), 'calculus repeated-first observation changed'
    reciprocal = cases.get('reciprocal', {})
    assert reciprocal.get('left_limit') == '−∞' and reciprocal.get('right_limit') == '+∞' and reciprocal.get('two_sided_limit_exists') is False and reciprocal.get('resolved') is False, 'calculus reciprocal one-sided distinction changed'
    flows = data.get('flows', [])
    assert len(flows) == 4 and sorted(f.get('width') for f in flows) == [320,320,1280,1280] and data.get('errors') == [], 'calculus normal observation scope/result changed'
    assert all(f.get('before') == f.get('after') == data['observation_revision'] and f.get('normalNative') is True and f.get('faultInjection') is False for f in flows), 'calculus ordinary operation identity changed'
    states = ['epsilon-initial','rational-open-endpoint','ratio-label','worked-limit','reciprocal-continuity','oscillating-discontinuity','quiz-initial','quiz-repeated-first']
    images = data.get('image_reviews', [])
    assert len(images) == 16 and {(i.get('width'),i.get('state')) for i in images} == {(width,state) for width in (1280,320) for state in states}, 'calculus actual image scope changed'
    assert all(i.get('actually_viewed') is True and i.get('review','').strip() and re.fullmatch(r'[0-9a-f]{64}',i.get('sha256','')) for i in images), 'calculus actual image review missing'
    narrow = data.get('narrow_semantics_probe', {}).get('actual', {})
    assert narrow.get('root') == narrow.get('viewport') == 320 and narrow['panel']['scrollWidth'] > narrow['panel']['clientWidth'] and narrow['epsilon']['right'] > narrow['panel']['right'] and narrow['delta']['right'] > narrow['panel']['right'], 'calculus narrow clipping observation changed'
    assert data.get('observation_fingerprint_sha256') == fingerprint(data,OBSERVATION_KEYS) == OBSERVATION_SHA, 'calculus original observation changed even after recomputing its fingerprint'
    return data


def check_current_materials():
    from check_limit_open_neighborhood_evidence import check_current_limit_open_neighborhood
    return check_current_limit_open_neighborhood()


if __name__ == '__main__':
    check_source()
    check_current_materials()
    print('University calculus:5 units/13 parts/102 indexed sessions; current ε–δ slice reviewed separately, two partial source items and other gaps retained')
