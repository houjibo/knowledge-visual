"""Bind current sound operation evidence while retaining the dated source and observations."""
import hashlib
import json
from pathlib import Path
import re

from check_middle_sound_scope import SOURCE, MATERIAL, FILES, ACADEMIC, SHOWN, STATES, check_source

ROOT = Path(__file__).resolve().parents[1]
UPDATE = 'docs/assessments/middle-sound-readable-controls-materials-2026-12-13.json'
PAGE = 'physics/middle/sound.html'
HISTORICAL = {
    MATERIAL: '19d4a82ecde5fcf2061f205d6e47f332d34889fd9b94ffab964196295ba19d5b',
    SOURCE: 'aedaeeae20c24ee8e7c875b637dedb2200bf7ab564b0a2d2952237870f3ee832',
    'docs/assessments/middle-physics-measurement-material-evidence-2026-12-12.json': '5a00342c21d0317f88ede50d54dc1d90ba39139bf9c807142279418486ebd37d',
    'docs/plans/curriculum-crosswalks/middle-physics-measurement-ce25.json': '87e195188441a672fee13d2dab93ddfab14a5d1affeb3e9004ec39b3d1d106a3',
    'docs/plans/curriculum-crosswalks/middle-physics-matter-ce25-academic.json': 'e1e6f66d5c5de79b6d4adc4d865995fd381efdec88955200b209a9dcfec8ccf1',
    'openspec/changes/curriculum-source-gap-baseline/ce25-middle-physics-source-ledger.json': 'e7b5e91133dd9fabdf8429ad94a181aadfa20264a0a05cdafbd45438b6812256',
}
MODELS = {
    'echoStateAt': 'a33ebc6e8578646afb63595b2590baa17f4eda44db68c3fbd5e127484cee6c6c',
    'toneModel': 'd65391103acd7fc787010e085a35e99c828b47ab683ec8cace7abdeed06b258f',
    'toneValue': 'd73ee0140aced4b6d881976639a7929fa5da5b584931355388fbd4e71b58f8c6',
}


def read(root, name):
    return json.loads((root / name).read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def stats(item, passed, failed=0):
    assert tuple(item[k] for k in ['expected', 'unexpected', 'skipped', 'flaky']) == (passed, failed, 0, 0)


def check_flows(data, flows):
    assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
    for flow in flows:
        assert flow['before'] == flow['after'] == data['observed_revision']
        assert flow['normalNative'] is True and flow['faultInjection'] is False
        assert {f['path']: f['sha256'] for f in flow['loaded']} == data['loaded_sha256']
        observed = flow['observed']
        states = {s['label']: s for s in observed['states']}
        assert len(states) == len(observed['states']) == 12 and set(states) == STATES
        for label in ['air', 'water', 'solid']:
            item = states[label]
            assert item['medium'] == label and item['ringCount'] > 0 and item['stored'] is None
            assert '已敲击' in item['vibrationStatus'] and '不表示介质粒子的运动轨迹' in item['vibrationStatus']
        vacuum = states['vacuum']
        assert (vacuum['ringCount'], vacuum['particleCount']) == (0, 0)
        assert '真空中不传声' in vacuum['vibrationStatus'] and vacuum['stored'] is None
        assert '340.0 m/s' in states['echo-default']['echo'] and '1.00 秒' in states['echo-default']['echo']
        echo = states['echo-return']
        assert all(t in echo['echo'] for t in ['325.0 m/s', '3.08 秒', '声波已返回'])
        assert [r['text'] for r in echo['rangeBounds']] == ['500 m', '-10°C']
        assert all(r['panelLeft'] <= r['left'] <= r['right'] <= r['panelRight'] for r in echo['rangeBounds'])
        tone = states['tone']
        assert (tone['frequency'], tone['amplitude'], tone['wave'], tone['toneButton']) == ('1000', '100', 'saw', '播放波形')
        assert '波长约 0.34 m' in tone['tone'] and observed['pausedToneBefore'] == observed['pausedToneAfter']
        for state in states.values():
            assert state['panel']['scroll'] == state['panel']['client']
            assert state['imageName'].strip()
        for name, count in [('quiz-first-wrong', 0), ('quiz-corrected-once', 1), ('quiz-four', 4)]:
            assert f'已答对 {count} / 5' in states[name]['quiz'] and states[name]['stored'] is None
        assert '再想想' in states['quiz-first-wrong']['quizFeedback']
        saved = states['quiz-finite-complete']
        stored = json.loads(saved['stored'])
        assert '已答对 5 / 5' in saved['quiz'] and '已保存' in saved['quiz']
        assert set(stored) == {'sound'} and type(stored['sound']) is int and stored['sound'] > 0
        fresh = states['reload-history']
        assert fresh['stored'] == saved['stored'] and '已答对 0 / 5' in fresh['quiz'] and '已保存' in fresh['quiz']
        geometry = observed['geometry']
        assert geometry['rootScroll'] == geometry['viewport'] == flow['width']
        assert geometry['hasAccessibleName'] is True and geometry['hasKeyboardTabstop'] is False
        assert geometry['navigationPosition'] == 'static' and geometry['navigationBeforeContent'] is True


def check_sound_controls(root=ROOT, data=None, *, bind_bytes=True):
    data = read(root, UPDATE) if data is None else data
    assert set(data) == {'kind', 'review_date', 'observed_revision', 'environment', 'parent_material', 'historical_sha256', 'updated_topic', 'loaded_sha256', 'unchanged_model_functions', 'flows', 'image_reviews', 'errors', 'content', 'academic', 'diagnostics', 'validation', 'operation_limits', 'boundaries'}
    assert data['kind'] == 'middle-sound-readable-controls-material-update'
    assert data['review_date'] == '2026-12-13' and re.fullmatch('[a-f0-9]{40}', data['observed_revision'])
    assert data['parent_material'] == MATERIAL and data['historical_sha256'] == HISTORICAL
    for path, expected in HISTORICAL.items():
        assert digest(root / path) == expected, 'dated source, map or observation changed: ' + path
    check_source(read(root, SOURCE))
    parent = read(root, MATERIAL)
    pair = data['updated_topic']
    assert pair['page'] == PAGE and pair['prior_sha256'] == parent['loaded_sha256'][PAGE]
    assert pair['current_sha256'] == data['loaded_sha256'][PAGE] == '573795294503b1768dfb1a9e39b70e1bd85d5d14daa15e7915bf835de7c00b71'
    assert pair['current_sha256'] != pair['prior_sha256']
    assert set(data['loaded_sha256']) == FILES and not data['errors']
    for path in FILES - {PAGE}:
        assert data['loaded_sha256'][path] == parent['loaded_sha256'][path]
    assert data['unchanged_model_functions'] == MODELS
    if bind_bytes:
        for path, expected in data['loaded_sha256'].items():
            assert digest(root / path) == expected, 'current sound dependency changed: ' + path
        text = (root / PAGE).read_text()
        for name, expected in MODELS.items():
            model = re.search(r'function ' + name + r'\([^\n]*\) \{.*?\n\}', text, re.S)
            assert model and hashlib.sha256(model.group().encode()).hexdigest() == expected, name
    assert data['content'] == [dict(locator='2.3.1', status='partial'), dict(locator='2.3.2', status='partial')]
    assert data['academic'] == [dict(locator=loc, status=status, scope='selected-sound-page-only; not a whole-theme conclusion', real_learner_attainment=False) for loc, status in zip(ACADEMIC, ['partial', 'partial', 'unmapped', 'unmapped'])]
    assert data['environment'] == 'clean-local-checkout'
    check_flows(data, data['flows'])
    images = data['image_reviews']
    assert len(images) == 12 and {(i['width'], i['state']) for i in images} == {(w, s) for w in [320, 1280] for s in SHOWN}
    assert all(i['actually_viewed'] is True and i['review'].strip() and len(i['sha256']) == 64 for i in images)
    diagnostic = data['diagnostics']
    assert diagnostic['instrumented'] is True and diagnostic['normal_learning_evidence'] is False
    assert (diagnostic['device_scale_factor'], diagnostic['recorded_text_scenes']) == (2, 64)
    rows = diagnostic['summary']
    assert len(rows) == 8 and {(r['project'], r['viewport']) for r in rows} == {(p, w) for p in ['desktop', 'mobile'] for w in [320, 375, 768, 1280]}
    expected_scenes = ['vibration/' + s for s in ['air', 'water', 'solid', 'vacuum']] + ['speed/given'] + ['tone/' + s for s in ['sine', 'square', 'saw']]
    assert all(r['scene_labels'] == expected_scenes and r['scenes'] == 8 and r['minimum_glyph_height_css_px'] >= 10 and r['all_text_in_frame'] is True for r in rows)
    validation = data['validation']
    stats(validation['before_change']['stats'], 2, 6)
    stats(validation['before_navigation_fix']['stats'], 0, 2)
    stats(validation['after_change']['stats'], 8)
    stats(validation['related_existing']['stats'], 14)
    stats(validation['package_normal']['stats'], 6)
    version = dict(schema_version=1, revision=data['observed_revision'], site_files_modified=False)
    assert validation['package_normal']['before'] == validation['package_normal']['after'] == version
    assert (validation['normal_cases'], validation['diagnostic_cases'], validation['site_files']) == (6, 2, 738)
    assert validation['default_full_executed_this_slice'] is False
    package = validation['packaged_native']
    assert package['environment'] == 'packaged-file-and-subpath'
    assert package['observed_revision'] == data['observed_revision'] and package['errors'] == package['images'] == []
    check_flows(data, package['flows'])
    assert data['operation_limits'] == dict(inner_speed_panel_overflow_at_320=False, canvas_has_accessible_name=True, canvas_has_keyboard_tabstop=False, drum_has_separate_keyboard_button=True, navigation_in_page_flow=True, actual_audio=False, blue_points_are_particle_motion_model=False, finite_quiz_preserves_first_attempt_history=False, physics_completion_storage_type='positive-integer-timestamp')
    assert data['boundaries'] == dict(national_curriculum_denominator=None, attainment_percentage=None, noise_harm_and_control_material='unmapped-within-selected-sound-page', real_physical_experiment_observed=False, real_noise_investigation_observed=False, real_attitude_attainment=False, whole_motion_theme_mapped=False, echo_is_independent_speed_measurement=False)
    return data


def check_current_sound_controls(root=ROOT):
    check_sound_controls(root, bind_bytes=False)
    from check_noise_control_evidence import check_noise_control
    return check_noise_control(root)


def current_static_sound(root, prior_sha256):
    data = check_sound_controls(root, bind_bytes=False)
    assert prior_sha256 == data['updated_topic']['prior_sha256'], 'unexpected static sound predecessor'
    from check_noise_control_evidence import current_noise_sha
    return current_noise_sha(root, data['updated_topic']['current_sha256'])


def current_echo_resources(root, prior):
    data = check_sound_controls(root, bind_bytes=False)
    paths = {PAGE, 'physics/middle/assets/common.js', 'physics/middle/assets/nav.js'}
    assert prior == {p: read(root, MATERIAL)['loaded_sha256'][p] for p in paths}, 'unexpected dated echo resources'
    from check_noise_control_evidence import current_noise_echo_resources
    return current_noise_echo_resources(root, {p: data['loaded_sha256'][p] for p in paths})


if __name__ == '__main__':
    check_current_sound_controls()
    print('Current sound: readable controls, keyboard drum and reviewed echo; dated sources/maps unchanged, noise and attainment remain uncredited.')
