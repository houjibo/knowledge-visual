"""Bind the current abacus layout review without promoting material or learner status."""
from hashlib import sha256
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
# A later diagram change needs a new reviewed record and an explicit current route.
CURRENT_REVIEW = 'docs/assessments/primary-math-abacus-layout-materials-2026-12-13.json'
FILES = {'math/index.html', 'math/topics/abacus/index.html', 'math/assets/js/common.js', 'math/assets/css/common.css'}
STATES = {'initial', 'six-hundred-two', 'ten-thousand', 'actual-target-correct', 'reading', 'challenge', 'completed'}


def read_review():
    return json.loads((ROOT / CURRENT_REVIEW).read_text())


def check_abacus_materials(data):
    assert data['scope'] == 'abacus-layout-only' and len(data['observed_revision']) == 40
    assert data['errors'] == [] and set(data['loaded_sha256']) == FILES
    for name, digest in data['loaded_sha256'].items():
        assert sha256((ROOT / name).read_bytes()).hexdigest() == digest, name
    changed = data['changed_prior_materials']
    assert set(changed) == {'math/topics/abacus/index.html'}
    for name, pair in changed.items():
        assert pair['prior_sha256'] != pair['current_sha256'] == data['loaded_sha256'][name]
    assert data['boundaries'] == dict(random_target_expanded=False, curriculum_status_upgraded=False,
                                     national_attainment_claim=False, real_learner_evidence=False)
    flows = data['flows']
    assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
    for flow in flows:
        assert flow['before'] == flow['after'] == data['observed_revision']
        assert flow['normalNative'] and not flow['faultInjection']
        assert {i['path']: i['sha256'] for i in flow['loaded']} == data['loaded_sha256']
        observed = flow['observed']; states = {i['label']: i for i in observed['states']}
        initial = states['initial']; assert initial['digits'] == ['0'] * 5 and initial['score'] == '0'
        assert 0 <= int(initial['target']) <= 9
        for label, digits, number in [('six-hundred-two', ['0','0','6','0','2'], '602'), ('ten-thousand', ['1','0','0','0','0'], '10000')]:
            state = states[label]
            assert state['target'] == initial['target'] and state['digits'] == digits and state['score'] == '0'
            assert '你拨的是 ' + number in state['feedback']
        correct = states['actual-target-correct']
        assert correct['target'] == initial['target'] and correct['digits'] == ['0'] * 4 + [initial['target']]
        assert correct['score'] == '10' and '正确' in correct['feedback']
        assert observed['savedAfterReload'] is True and observed['progress'] == '✓ 本主题已完成'
        geometry = observed['geometry']; assert geometry['viewport'] == geometry['rootScroll'] == flow['width']
        if flow['width'] == 1280:
            assert {b['id'] for b in geometry['boxes']} == {'repTarget','repSvg','repDigitControls','repCheck'}
            assert all(0 <= b['top'] < b['bottom'] <= 900 for b in geometry['boxes'])
    images = data['image_reviews']
    assert len(images) == 14 and {(i['width'],i['state']) for i in images} == {(w,s) for w in [320,1280] for s in STATES}
    assert all(i['actually_viewed'] is True and len(i['sha256']) == 64 and i['review'].strip() for i in images)
    validation = data['validation']; assert validation['new_browser'] == 4 and validation['site_files'] == 736
    stats = validation['related_browser']; assert tuple(stats[k] for k in ['expected','unexpected','skipped','flaky']) == (16,0,0,0)
    package = validation['package_normal']
    assert package['before'] == package['after'] == dict(schema_version=1,revision=data['observed_revision'],site_files_modified=False)
    assert tuple(package['stats'][k] for k in ['expected','unexpected','skipped','flaky']) == (4,0,0,0)
    native = validation['package_native']
    assert native['observed_revision'] == data['observed_revision'] and native['errors'] == native['images'] == []
    assert len(native['flows']) == 2 and {f['width'] for f in native['flows']} == {320,1280}
    assert all(f['before'] == f['after'] == data['observed_revision'] and f['normalNative'] and not f['faultInjection'] and {i['path']:i['sha256'] for i in f['loaded']} == data['loaded_sha256'] for f in native['flows'])


def check_abacus_evidence():
    check_abacus_materials(read_review())


if __name__ == '__main__':
    check_abacus_evidence()
    print('Abacus layout: exact current bytes, fourteen viewed images and distinct manual/target feedback retained; no attainment upgrade.')
