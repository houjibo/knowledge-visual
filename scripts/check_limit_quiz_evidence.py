"""Bind finite quiz repairs while retaining the original calculus audit and gaps."""
import json
import re
from check_university_calculus_scope import ROOT, SOURCE, SOURCE_SHA, MATERIAL as PRIOR, LOADED as OLD, sha, fingerprint, check_calculus_material

MATERIAL = 'docs/assessments/university-limit-quiz-materials-2026-12-13.json'
READING = 'docs/assessments/university-limit-quiz-sources-2026-12-13.json'
PRIOR_SHA = 'ac83915b96e3f491e35b9e4722fbf8facce1083d4c99ff0dfc65838852253507'
PAGE = 'math/uni/limit.html'
MODEL = 'math/uni/assets/limit-quiz-model.js'
RESOURCES = {**OLD, PAGE: 'b2289f8bb91085f6ed53cb61aa5c771f921aa8c9b90894c274b06c36a38c1067',
             MODEL: '29d14c9ab87b5be1a8ad108679a76457ac26f6eac6dbf60a0661d306754fac3c'}
EXPLORATION_SHA = 'ec2cf987010cc49050c70cb83e2adcdaa442e23eb621bbc3b1f29b03565ddeaa'
READING_SHA = '7dd763878f19f579f2621fc83a231f5fbd997581f14d6e952bbc175f5b5b8fda'
OBSERVATION_SHA = '75d6dd27c5ea01620473c540bda9f32ae5622b7e893ff64ff951c02183652df9'
OBSERVATION_KEYS = ['flows', 'image_reviews', 'errors', 'browser', 'storage_diagnostic']
ANSWER_INDICES = [1, 2, 1, 1, 0, 1, 0, 2]
LABELS = ['initial', 'repeated-first', 'wrong-first', 'corrected', 'cleared-first', 'five-before-save',
          'saved', 'edited-after-save', 'returned-first', 'reload-history']


def read(path):
    return json.loads((ROOT / path).read_text())


def stats(data, expected):
    assert data['expected'] == expected and all(data[k] == 0 for k in ('skipped', 'unexpected', 'flaky')), 'executed test scope/result changed'


def counts(state):
    text = state['summary']
    current = re.search(r'当前核对正确(\d+)/8', text)
    first = re.search(r'首答正确(\d+)/(\d+)；已首答(\d+)/8', text)
    corrected = re.search(r'首答错误后订正(\d+)题', text)
    assert current and first and corrected and first[2] == first[3], 'distinct/first summary missing'
    return int(current[1]), int(first[1]), int(first[2]), int(corrected[1])


def geometry(state, width):
    g = state['geometry']
    assert g['root'] == g['viewport'] == width and len(g['controls']) == 8, 'quiz geometry scope changed'
    assert all(c['height'] >= 44 and c['left'] >= 0 and c['right'] <= width for c in g['controls']), 'quiz controls outside viewport or too short'


def saved(raw):
    data = json.loads(raw)
    assert set(data) == {'uni:limit'} and type(data['uni:limit']) is int and data['uni:limit'] > 0, 'original namespaced timestamp required'


def runtime_flow(flow, revision):
    assert flow['before'] == flow['after'] == revision, 'observation revision changed'
    assert {r['path']: r['sha256'] for r in flow['loaded']} == RESOURCES, 'loaded material binding changed'
    for c in flow.get('cacheRevalidations', []):
        assert c['status'] == 304 and c['prior_verified_status'] == 200 and c['reused_sha256'] == RESOURCES[c['path']], 'unverified cache body'


def check_flows(flows, revision):
    assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}, 'normal viewport scope changed'
    expected = [(0,0,0,0), (1,1,1,0), (1,1,2,0), (2,1,2,1), (1,1,2,0),
                (5,4,5,1), (5,4,5,1), (4,4,5,1), (5,4,5,1), (0,0,0,0)]
    for f in flows:
        runtime_flow(f, revision)
        assert f['normalNative'] is True and f['faultInjection'] is False, 'normal flow includes injection'
        assert [s['label'] for s in f['states']] == LABELS, 'normal states omitted'
        states = dict(zip(LABELS, f['states']))
        for state, count in zip(f['states'], expected):
            assert counts(state) == count, 'distinct/first/correction count changed'
            assert state['finishDisabled'] is (state['label'] != 'five-before-save'), 'save qualification changed'
            geometry(state, f['width'])
        assert all(states[k]['stored'] is None for k in LABELS[:6]), 'automatic answer wrote theme'
        first = states['wrong-first']['first']
        assert 'A. 0' in first and '首次答错' in first
        assert all(states[k]['first'] == first for k in ['corrected', 'cleared-first', 'returned-first']), 'first answer rewritten'
        assert all('解释' in states[k]['feedback'] for k in LABELS[1:9]), 'explanation lost after render'
        assert '首答与解释保留' in states['cleared-first']['feedback']
        done = states['saved']
        saved(done['stored'])
        assert '本机主题标记已记录' in done['save'] and '答案和首答只保留在本页' in done['save'], 'save boundary missing'
        assert all(states[k]['stored'] == done['stored'] for k in LABELS[6:]), 'history or edit rewrote theme'
        reload = states['reload-history']
        assert '尚无首答' in reload['first'] and '历史主题标记' in reload['save'], 'history became current credit'


def image_review(images, states):
    assert len(images) == 2 * len(states) and {(i['width'], i['state']) for i in images} == {(w,s) for w in (320,1280) for s in states}, 'image scope changed'
    assert all(i['actually_viewed'] is True and i['review'].strip() and i['review_method'] == 'direct inspection of this candidate image' and re.fullmatch('[0-9a-f]{64}', i['sha256']) for i in images), 'actual image review missing'


def check_current_limit_quiz(data=None, bind_bytes=True):
    d = read(MATERIAL) if data is None else data
    assert sha((ROOT / PRIOR).read_bytes()) == PRIOR_SHA, 'dated calculus observation body changed'
    prior = check_calculus_material(bind_bytes=False)
    assert d['kind'] == 'university-limit-quiz-current-material-review'
    assert d['prior_review'] == dict(path=PRIOR, sha256=PRIOR_SHA) and d['source_scope'] == dict(path=SOURCE, sha256=SOURCE_SHA), 'original source/review binding changed'
    assert d['answer_reading'] == dict(path=READING, sha256=READING_SHA) and sha((ROOT / READING).read_bytes()) == READING_SHA, 'finite answer reading changed'
    reading = read(READING)
    assert reading['national_curriculum_credit'] is None and [r['answer_index'] for r in reading['answer_checks']] == ANSWER_INDICES
    assert d['scope'] == 'eight distinct current answer checks, immutable first choices, persistent explanations and explicit truthful theme recording'
    assert d['loaded_sha256'] == RESOURCES and d['changed_prior_materials'] == {PAGE: dict(prior_sha256=OLD[PAGE], current_sha256=RESOURCES[PAGE])} and d['added_materials'] == {MODEL: RESOURCES[MODEL]}, 'current byte transition changed'
    if bind_bytes:
        for name, digest in RESOURCES.items():
            assert sha((ROOT / name).read_bytes()) == digest, 'new current material review required: ' + name
        page = (ROOT / PAGE).read_text()
        start = page.index('  /* ========== 函数库 ========== */')
        end = page.index('  /* ========== 模式 4: 互动练习 ========== */')
        assert sha(page[start:end].encode()) == EXPLORATION_SHA, 'other exploration functions changed'
    assert d['unchanged_exploration_functions']['sha256'] == EXPLORATION_SHA and d['unchanged_exploration_functions']['unchanged'] is True
    for key in ('selected_session_audits', 'concept_audits', 'course_goal_audits', 'worked_example_audits'):
        assert d[key] == prior[key], 'source own semantics/status upgraded'
    assert d['question_ids'] == ['l'+str(i) for i in range(1,9)] and d['answer_indices'] == ANSWER_INDICES and d['required_distinct_current_correct'] == 5, 'finite question contract changed'
    assert d['errors'] == []
    check_flows(d['flows'], d['candidate_revision'])
    image_review(d['image_reviews'], LABELS)
    diag = d['storage_diagnostic']; report = diag['report']
    assert report['environment'] == 'local-storage-diagnostic' and report['observed_revision'] == d['candidate_revision'] and report['errors'] == [], 'diagnostic identity changed'
    assert len(report['flows']) == 2 and {f['width'] for f in report['flows']} == {320,1280}
    for f in report['flows']:
        runtime_flow(f, d['candidate_revision'])
        assert f['normalNative'] is False and f['faultInjection'] is True, 'diagnostic relabeled as ordinary operation'
        before, failed, retry = f['states']
        assert [s['label'] for s in f['states']] == ['five-before-write','write-failed','retry-saved']
        assert all(counts(s) == (5,5,5,0) and s['first'] == before['first'] for s in f['states']), 'failure/retry lost answer or first'
        assert before['stored'] is failed['stored'] is None and failed['pendingCacheDone'] is True, 'write-failure counterexample changed'
        assert '尚未保存' in failed['save'] and failed['finishDisabled'] is False, 'pending cache claimed saved'
        saved(retry['stored'])
        assert '本机主题标记已记录' in retry['save'] and retry['finishDisabled'] is True
    image_review(diag['image_reviews'], ['write-failed', 'retry-saved'])
    assert d['observation_fingerprint_sha256'] == fingerprint(d, OBSERVATION_KEYS) == OBSERVATION_SHA, 'actual observations changed even after recomputing fingerprint'
    assert d['finite_rules'] == dict(repeated_choice_adds_credit=False,first_choice_and_explanation_immutable=True,clear_current_clears_first=False,edited_wrong_keeps_current_credit=False,
        automatic_fifth_answer_writes_theme=False,explicit_save_requires_five_distinct_current_correct=True,write_success_requires_boolean_true=True,
        pending_progress_cache_is_write_success=False,answers_and_first_persisted=False,historical_mark_is_current_credit=False,missing_model_can_save=False), 'finite recording rules changed'
    assert d['unresolved'] == ['epsilon-delta-open-endpoint','reciprocal-one-sided-description','other-mode-keyboard-labels-canvas-and-pause','general-proof-and-other-calculus-materials'], 'unfixed exploration gaps removed'
    v = d['validation']; assert v['independent_model_cases'] == 384
    stats(v['related_stats'], 28); stats(v['directory_followup_stats'], 2)
    results = v['new_browser_results']
    assert len(results) == 28 and all(r['status'] == 'passed' for r in results) and {r['project'] for r in results} == {'desktop','mobile'}
    assert sum(r['title'].startswith('极限练习正常操作') for r in results) == 18 and sum(r['title'].startswith('极限练习本地诊断') for r in results) == 10
    assert len(v['directory_followup_results']) == 2 and all(r['status'] == 'passed' and '刷新清本轮' in r['title'] for r in v['directory_followup_results'])
    packaged = v['package_normal']; stats(packaged['stats'], 18)
    assert packaged['before'] == packaged['after'] == dict(schema_version=1,revision=d['candidate_revision'],site_files_modified=False)
    native = v['packaged_native']
    assert native['environment'] == 'packaged-file-and-subpath' and native['observed_revision'] == d['candidate_revision'] and native['images'] == native['errors'] == []
    assert {(f['width'],f['entry']) for f in native['flows']} == {(1280,'file'),(320,'HTTP subpath')}
    check_flows(native['flows'], d['candidate_revision'])
    assert v['default_full_executed_this_slice'] is False
    assert d['boundaries'] == dict(national_curriculum_denominator=None,coverage_percentage=None,real_learner_attainment=False,source_status_upgrade=False,whole_university_math_mapped=False,all_limit_modes_repaired=False), 'finite repair became coverage/attainment'
    return d


if __name__ == '__main__':
    check_current_limit_quiz()
    print('Limit quiz: eight distinct current answers, immutable first choices and explicit verified saving; original calculus gaps and scope retained.')
