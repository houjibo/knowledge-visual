"""Bind the current ε–δ repair to dated sources, browser evidence and exact runtime bytes."""
import json
import re
from pathlib import Path

import check_limit_quiz_evidence as quiz
from check_university_calculus_scope import ROOT, SOURCE as CALCULUS_SOURCE, SOURCE_SHA as CALCULUS_SOURCE_SHA, sha, fingerprint

MATERIAL = 'docs/assessments/university-limit-open-neighborhood-materials-2026-12-13.json'
READING = 'docs/assessments/university-limit-open-neighborhood-sources-2026-12-13.json'
PRIOR = quiz.MATERIAL
PRIOR_SHA = '6c869a72e830b8f7ad3d6caf38c50fb3c4792ac4a0c940ccf5698dff9dc59bdb'
READING_SHA = '58f31fcffb9845913b4b29cd1ebb9a9949949247dec5130a3a407b248ab13d7b'
PAGE = 'math/uni/limit.html'
MODEL = 'math/uni/assets/limit-neighborhood-model.js'
QUIZ_MODEL = 'math/uni/assets/limit-quiz-model.js'
CANDIDATE = 'c34f7bab7101c0b759e87461a8977dbb7048eed0'
PAGE_SHA = '5a3643734b54093ce841e8c0f5caad0ab86fd5e817929e30a460162f09ac72b6'
MODEL_SHA = '8645e64ff3e5b8934b5edb54e6173681b83528b4d6f8b706fb4018642e78f332'
QUIZ_MODEL_SHA = '29d14c9ab87b5be1a8ad108679a76457ac26f6eac6dbf60a0661d306754fac3c'
LOADED = {
    'math/assets/js/common.js': '298d43d1358142a82d41f1c40f52ef154cc39de022cc72ed4c56b8a2c15cfbb9',
    'math/assets/js/stage-directory-progress.js': 'e8abf61be68f73869fe36660bf97b118b68605e7c942199e0e7092ed6951e149',
    'math/uni/assets/common.js': '167141fea42957484402291cbb8e1bc597050bf4c5b1da27549f10115bcbd11c',
    MODEL: MODEL_SHA,
    QUIZ_MODEL: QUIZ_MODEL_SHA,
    'math/uni/assets/nav.js': '124874240a0f9c811de5a7cc4e6d66edd5147040f1bf62775e08f5d934758cfb',
    'math/uni/index.html': '0c9d1d970456bb56f7721f569a8324a1f6a1968cd1858cca14f10b59dab31675',
    PAGE: PAGE_SHA,
}
OTHER_MODES_SHA = '0fed1d9bab3012c9c7b4c07bc30f9f1f5b8da2184a85d3c782c303b9cba5a6da'
OBSERVATION_KEYS = ['flows', 'ordinary_image_review', 'image_reviews', 'missing_model_diagnostic',
                    'selected_session_audits', 'mathematical_contract', 'unresolved', 'boundaries']
OBSERVATION_SHA = '6fbb3d84faa333661d64808a5e6c581386661d815e8e6b3bd8617596f9d2ba0f'
FLOW_LABELS = ['initial', 'rational-equal-proof', 'rational-equal-result', 'rational-counterexample',
               'square-grid-miss', 'square-boundary-proof', 'sin-large-unresolved', 'sqrt-domain',
               'oscillation-small', 'small-square-controls']
IMAGE_STATES = ['initial', 'initial-mode-switch', 'rational-equal-proof', 'rational-equal-result',
                'rational-counterexample', 'square-grid-miss', 'square-boundary-proof', 'sin-large-proof',
                'sin-large-unresolved', 'sqrt-domain', 'oscillation-small', 'small-square-controls']
DIAGNOSTIC_LABELS = ['missing', 'quiz-available', 'compute-available']


def read(path):
    return json.loads((ROOT / path).read_text())


def image_review(images, states, label):
    assert len(images) == 2 * len(states) and {(i['width'], i['state']) for i in images} == {
        (width, state) for width in (320, 1280) for state in states
    }, label + ' image scope changed'
    assert all(i['actually_viewed'] is True and i['review'].strip()
               and i['review_method'] == 'direct inspection of this candidate image'
               and re.fullmatch(r'[0-9a-f]{64}', i['sha256']) for i in images), label + ' actual image review missing'


def stats(value, expected, label):
    assert (value.get('expected'), value.get('skipped'), value.get('unexpected'), value.get('flaky')) == (
        expected, 0, 0, 0
    ), label + ' executed test scope changed'


def runtime_flow(flow, entry=None):
    assert flow['before'] == flow['after'] == CANDIDATE, 'browser flow revision changed'
    assert flow['normalNative'] is True and flow['faultInjection'] is False, 'ordinary flow includes a fault'
    if entry is not None:
        assert flow['entry'] == entry, 'packaged entry changed'
    assert [s['label'] for s in flow['states']] == FLOW_LABELS, 'ordinary flow state order changed'
    by_label = {s['label']: s for s in flow['states']}
    assert by_label['rational-equal-proof']['state'] == 'certified'
    assert '端点不取' in '\n'.join(by_label['rational-equal-proof']['proof']), 'strict endpoint proof changed'
    assert 'x≠1' in by_label['rational-equal-proof']['domain']
    assert by_label['rational-counterexample']['state'] == 'counterexample', 'neighborhood counterexample changed'
    assert by_label['square-grid-miss']['state'] == 'unresolved', 'finite grid miss cannot prove the condition'
    assert by_label['sin-large-unresolved']['state'] == 'unresolved'
    assert '不能证明所有邻域点' in by_label['square-grid-miss']['observation'], 'finite sample was described as proof'
    geometry = by_label['small-square-controls']['geometry']
    width = flow['width']
    assert geometry['viewport'] == geometry['root'] == width, 'viewport/root geometry changed'
    assert all(0 <= c['left'] < c['right'] <= width and c['height'] >= 44 for c in geometry['controls']), 'control outside viewport or too small'


def check_current_limit_open_neighborhood(data=None, bind_bytes=True):
    d = read(MATERIAL) if data is None else data
    # Preserve both prior reviews as dated evidence while moving current-byte binding here.
    previous = quiz.check_current_limit_quiz(bind_bytes=False)
    assert sha((ROOT / PRIOR).read_bytes()) == PRIOR_SHA, 'dated limit quiz review body changed'
    assert d['kind'] == 'university-limit-open-neighborhood-current-material-review'
    assert d['candidate_revision'] == CANDIDATE
    assert d['prior_review'] == {'path': PRIOR, 'sha256': PRIOR_SHA}, 'prior review binding changed'
    assert d['source_scope'] == {'path': CALCULUS_SOURCE, 'sha256': CALCULUS_SOURCE_SHA}, 'source/review binding changed'
    assert d['prior_limit_quiz_review'] == {
        'path': PRIOR, 'sha256': PRIOR_SHA,
        'reading_path': quiz.READING, 'reading_sha256': quiz.READING_SHA,
    }, 'prior quiz reading binding changed'
    reading = read(READING)
    assert sha((ROOT / READING).read_bytes()) == READING_SHA and reading['kind'] == 'university-limit-open-neighborhood-source-reading'
    assert reading['national_curriculum_credit'] is None and [s['key'] for s in reading['sources']] == [
        'openstax-precise-limit', 'openstax-limit-laws-squeeze'
    ], 'new mathematical reading scope changed'
    assert d['open_neighborhood_reading'] == {
        'path': READING, 'sha256': READING_SHA, 'source_count': 2, 'national_curriculum_credit': None
    }, 'new mathematical reading scope changed'
    assert d['scope'] == ('five existing functions in the limit page: strict punctured-domain neighborhoods, conservative sufficient bounds, '
                          'actual counterexamples, and unresolved finite sampling; no general epsilon-delta proof skill or course coverage claim')
    assert d['loaded_sha256'] == LOADED
    assert d['changed_prior_materials'] == {
        PAGE: {'prior_sha256': 'b2289f8bb91085f6ed53cb61aa5c771f921aa8c9b90894c274b06c36a38c1067', 'current_sha256': PAGE_SHA}
    }
    assert d['added_materials'] == {MODEL: MODEL_SHA} and d['preserved_materials'] == {QUIZ_MODEL: QUIZ_MODEL_SHA}, 'runtime transition changed'
    assert d['unchanged_other_mode_functions'] == {
        'scope': 'compute, continuity and quiz implementations', 'sha256': OTHER_MODES_SHA, 'unchanged': True
    }
    if bind_bytes:
        for name, digest in LOADED.items():
            assert sha((ROOT / name).read_bytes()) == digest, 'new current material review required: ' + name
        page = (ROOT / PAGE).read_text()
        start = page.index('  /* ========== 模式 2: 极限计算 ========== */')
        end = page.index('  /* ========== 主循环 ========== */')
        assert sha(page[start:end].encode()) == OTHER_MODES_SHA, 'unmodified limit modes or quiz changed'
    assert d['selected_session_audits'][0]['source_key'] == 'S004'
    assert d['selected_session_audits'][0]['source_parent_key'] == 'U1.A'
    assert d['selected_session_audits'][0]['source_semantics'] == '极限与连续'
    assert d['selected_session_audits'][0]['status'] == 'partial', 'source status/meaning upgraded'
    assert d['selected_session_audits'][0]['evidence'] == [PAGE]
    assert all(d['selected_session_audits'][0][k].strip() for k in ('observed', 'gap'))
    assert d['selected_session_audits'][1] == previous['selected_session_audits'][1], 'other selected source status/meaning changed'
    for key in ('concept_audits', 'course_goal_audits', 'worked_example_audits'):
        assert d[key] == previous[key], 'unreviewed course outcomes were upgraded'
    assert all(x['status'] == 'unmapped' for x in d['concept_audits'] + d['course_goal_audits'])
    assert all(x['status'] == 'unmapped' and x['pdf_read'] is False for x in d['worked_example_audits'])
    assert d['mathematical_contract'] == {
        'candidate_functions': ['sin(x)/x', 'x² at 2', '(x²−1)/(x−1) at 1', '√x at 1', 'x·sin(1/x) at 0'],
        'neighborhood': 'only original-domain points with 0 < |x−x₀| < δ; exclude x₀ and both endpoints',
        'automatically_selected_delta_uses_analytic_bounds': True,
        'finite_grid_miss_is_never_a_proof': True,
        'square_grid_miss_result': 'unresolved',
        'rational_equal_tolerance_result': 'certified',
        'rational_hole_remains_out_of_original_domain': True,
        'sampling_and_plot_are_floating_point_approximations': True,
    }, 'mathematical boundary contract changed'
    assert len(d['flows']) == 2 and {f['width'] for f in d['flows']} == {320, 1280} and d['errors'] == []
    for flow in d['flows']:
        runtime_flow(flow)
    approval = d['ordinary_image_review']
    assert approval == {'revision': CANDIDATE, 'approved': True, 'review_complete': True}, 'ordinary image approval missing'
    image_review(d['image_reviews'], IMAGE_STATES, 'ordinary')
    diagnostic = d['missing_model_diagnostic']
    assert diagnostic['image_review'] == {'revision': CANDIDATE, 'approved': True, 'review_complete': True}
    report = diagnostic['report']
    assert report['environment'] == 'clean-local-checkout' and report['revision'] == CANDIDATE and report['errors'] == []
    assert report['normalNative'] is False and report['faultInjection'] is True, 'missing-model diagnostic was relabeled as normal'
    assert len(report['flows']) == 2 and {f['width'] for f in report['flows']} == {320, 1280}
    for flow in report['flows']:
        assert flow['before'] == flow['after'] == CANDIDATE
        assert flow['normalNative'] is False and flow['faultInjection'] is True, 'missing-model diagnostic fault flow was relabeled'
        assert [s['label'] for s in flow['states']] == ['missing', 'quiz-available', 'compute-available']
        assert '其他模式可继续使用' in flow['states'][0]['status'] and flow['states'][0]['sliderCount'] == 0, 'missing-model diagnostic did not isolate the new mode'
        assert all(s['stored'] is None for s in flow['states'])
        assert flow['states'][1]['text'].startswith('当前核对正确1/8')
        assert flow['states'][2]['nextVisible'] is True
    image_review(diagnostic['image_reviews'], DIAGNOSTIC_LABELS, 'missing-model diagnostic')
    assert d['unresolved'] == [
        'finite-sampling-is-not-a-general-proof', 'reciprocal-one-sided-description',
        'other-mode-keyboard-canvas-and-pause', 'general-proof-and-other-calculus-materials'
    ], 'remaining calculus gaps changed'
    assert d['boundaries'] == {
        'national_curriculum_denominator': None, 'coverage_percentage': None, 'real_learner_attainment': False,
        'source_status_upgrade': False, 'whole_university_math_mapped': False, 'all_limit_modes_repaired': False,
    }, 'finite repair became curriculum coverage or learner attainment'
    assert d['observation_fingerprint_sha256'] == fingerprint(d, OBSERVATION_KEYS) == OBSERVATION_SHA, 'observed behavior changed even after recomputing its fingerprint'

    validation = d['validation']
    assert validation['model'] == {'automatic_cases': 1000, 'manual_cases': 360, 'independently_evaluated_points': 13538}, 'model cases or independent points changed'
    assert validation['collection'] == {
        'desktop': 2266, 'mobile': 2266, 'total': 4532, 'configuration_skipped': 15,
        'fingerprint_sha256': '4f8eeb30321bae28496fb5992248353c552c20ea6e46b5ca3652416fa14091c9',
    }, 'browser collection changed'
    stats(validation['related_stats'], 48, 'related browser')
    results = validation['new_browser_results']
    assert len(results) == 20 and {r['project'] for r in results} == {'desktop', 'mobile'}
    assert all(r['status'] == 'passed' for r in results)
    assert sum(r['title'].startswith('极限邻域正常操作') for r in results) == 16
    assert sum(r['title'].startswith('极限邻域本地诊断') for r in results) == 4
    package = validation['package_normal']
    stats(package['stats'], 16, 'package browser')
    assert package['before'] == package['after'] == {
        'schema_version': 1, 'revision': CANDIDATE, 'site_files_modified': False
    }, 'release package changed while running'
    package_results = validation['package_browser_results']
    assert len(package_results) == 16 and {r['project'] for r in package_results} == {'desktop', 'mobile'}
    assert all(r['status'] == 'passed' and r['title'].startswith('极限邻域正常操作') for r in package_results)
    native = validation['packaged_native']
    assert native['environment'] == 'packaged-file-and-subpath' and native['observed_revision'] == CANDIDATE
    assert native['images'] == native['errors'] == []
    assert {(f['width'], f['entry']) for f in native['flows']} == {(1280, 'file'), (320, 'HTTP subpath')}
    for flow in native['flows']:
        runtime_flow(flow, flow['entry'])
    assert validation['default_full_release_suite_executed'] is False
    if validation.get('static_check') is not None:
        assert validation['static_check'] == {
            'command': 'npm run check:static', 'exit_code': 0, 'passed': True, 'failures': 0
        }, 'default static gate did not pass'
    return d


if __name__ == '__main__':
    check_current_limit_open_neighborhood()
    print('University calculus: the five-function ε–δ slice is bound to current bytes and reviewed; prior partial and unmapped scopes remain.')
