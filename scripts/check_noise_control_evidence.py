"""Bind current noise judgements without replacing dated sound or measurement evidence."""
import hashlib
import json
from pathlib import Path
import re

from check_sound_controls_evidence import (PAGE, MODELS, HISTORICAL, check_sound_controls,
                                           check_flows, stats, read, digest)

ROOT = Path(__file__).resolve().parents[1]
UPDATE = 'docs/assessments/middle-sound-noise-control-materials-2026-12-13.json'
PARENT = 'docs/assessments/middle-sound-readable-controls-materials-2026-12-13.json'
PARENT_SHA = '9529e5b0685655fe740d92a79481d5c241492ed986e21cd8c91b963c7d5d9ef7'
NEW = {'physics/middle/assets/noise-control-model.js', 'physics/middle/assets/noise-control.js', 'physics/middle/assets/noise-control.css'}
SHOWN = {'air', 'vacuum', 'echo-return', 'tone', 'quiz-first-wrong', 'quiz-finite-complete', 'noise-first-wrong', 'noise-corrected', 'noise-submitted', 'noise-revoked', 'noise-new-round'}
NOISE_STATES = {'noise-incomplete', 'noise-first-wrong', 'noise-edited', 'noise-corrected', 'noise-two', 'noise-three', 'noise-submitted', 'noise-revoked', 'noise-new-round', 'noise-reload'}


def check_noise_flows(data, flows):
    check_flows(data, flows)
    for flow in flows:
        states = {s['label']: s for s in flow['observed']['noiseStates']}
        assert set(states) == NOISE_STATES and len(flow['observed']['noiseStates']) == 10
        old = next(s for s in flow['observed']['states'] if s['label'] == 'reload-history')['stored']
        for state in states.values():
            assert state['stored'] == old, 'noise practice changed the sound timestamp'
            g = state['geometry']
            assert g['root'] == g['viewport'] == flow['width'] and g['client'] == g['scroll']
        empty = states['noise-incomplete']
        assert '尚未登记' in empty['first'] and set(empty['selected'].values()) == {''}
        assert empty['historyCount'] == 0 and empty['submitDisabled'] is True
        wrong = states['noise-first-wrong']
        assert wrong['selected'] == dict(effect='interference', measure='maintenance', stage='path', evidence='silent')
        assert all(t in wrong['first'] for t in ['需订正', '传播途中', '完全没有噪声']) and '不能证明' in wrong['feedback']
        for name in ['noise-edited', 'noise-corrected']:
            assert states[name]['first'] == wrong['first']
            assert states[name]['selected'] == dict(effect='interference', measure='maintenance', stage='source', evidence='bounded')
        assert '再次检查' in states['noise-edited']['current']
        assert '当前已检查：合适' in states['noise-corrected']['current']
        two = states['noise-two']
        assert '当前已检查：合适' in two['current']
        assert two['selected'] == dict(effect='interference', measure='barrier', stage='path', evidence='bounded')
        assert '2 / 3' in two['progress'] and two['submitDisabled'] is True and two['historyCount'] == 0
        three = states['noise-three']
        assert '当前已检查：合适' in three['current']
        assert three['selected'] == dict(effect='hearing', measure='protectors', stage='receiver', evidence='bounded')
        assert '3 / 3' in three['progress'] and three['submitDisabled'] is False and three['historyCount'] == 0
        saved = states['noise-submitted']
        assert '已显式提交' in saved['progress'] and saved['submitDisabled'] is True and saved['historyCount'] == 1
        assert all(t in saved['history'] for t in ['首答需订正', '作用位置：传播途中', '完全没有噪声', '提交时的判断：合适', '作用位置：声源处'])
        revoked = states['noise-revoked']
        assert revoked['selected']['evidence'] == 'always-safe' and '再次检查' in revoked['current']
        assert '2 / 3' in revoked['progress'] and revoked['submitDisabled'] is True
        fresh = states['noise-new-round']
        assert '第 2 轮' in fresh['progress'] and '0 / 3' in fresh['progress'] and '尚未登记' in fresh['first']
        for state in [revoked, fresh]:
            assert state['history'] == saved['history'] and state['historyCount'] == 1
        reload = states['noise-reload']
        assert '第 1 轮' in reload['progress'] and '0 / 3' in reload['progress'] and reload['historyCount'] == 0


def check_noise_control(root=ROOT, data=None):
    data = read(root, UPDATE) if data is None else data
    assert set(data) == {'kind', 'review_date', 'observed_revision', 'environment', 'parent_material', 'historical_sha256', 'updated_topic', 'new_resources', 'loaded_sha256', 'unchanged_model_functions', 'source_review', 'content', 'academic', 'separate_contexts', 'flows', 'image_reviews', 'errors', 'validation', 'finite_model', 'boundaries'}
    assert data['kind'] == 'middle-sound-noise-control-material-update' and data['review_date'] == '2026-12-13'
    assert re.fullmatch('[a-f0-9]{40}', data['observed_revision']) and data['environment'] == 'clean-local-checkout'
    assert data['parent_material'] == dict(path=PARENT, sha256=PARENT_SHA) and digest(root / PARENT) == PARENT_SHA
    parent = read(root, PARENT)
    check_sound_controls(root, parent, bind_bytes=False)
    assert data['historical_sha256'] == HISTORICAL and data['unchanged_model_functions'] == MODELS
    pair = data['updated_topic']
    assert pair['page'] == PAGE and pair['prior_sha256'] == parent['loaded_sha256'][PAGE]
    assert pair['current_sha256'] == data['loaded_sha256'][PAGE] != pair['prior_sha256']
    assert data['new_resources'] == sorted(NEW) and set(data['loaded_sha256']) == set(parent['loaded_sha256']) | NEW
    for path, expected in data['loaded_sha256'].items():
        assert digest(root / path) == expected, 'current noise dependency changed: ' + path
        if path in parent['loaded_sha256'] and path != PAGE:
            assert expected == parent['loaded_sha256'][path]
    text = (root / PAGE).read_text()
    for name, expected in MODELS.items():
        model = re.search(r'function ' + name + r'\([^\n]*\) \{.*?\n\}', text, re.S)
        assert model and hashlib.sha256(model.group().encode()).hexdigest() == expected, name
    assert data['content'] == [dict(locator='2.3.1', status='partial'), dict(locator='2.3.2', status='partial', diagnostics=[dict(local_id=k, status='partial') for k in ['characteristics', 'modern-applications', 'noise-harm', 'noise-control']])]
    assert data['academic'] == parent['academic']
    assert data['separate_contexts'] == dict(example_4_given_noise_reduction_examples='partial-finite-given-situations', example_4_real_protective_attitude='unmapped', activity_2_community_or_worksite_investigation='unmapped', additional_numbered_content=False)
    sources = data['source_review']
    assert [s['id'] for s in sources] == ['hearing', 'protectors', 'engineering', 'ce25', 'ce22']
    urls = ['https://www.nidcd.nih.gov/health/noise-induced-hearing-loss', 'https://www.nidcd.nih.gov/health/hearing-protectors', 'https://www.cdc.gov/niosh/noise/prevent/engineering.html']
    for source, url in zip(sources[:3], urls):
        assert set(source) == {'id', 'url', 'status', 'bytes', 'sha256', 'review_date', 'limited_use'}
        assert source['url'] == url and source['status'] == 200 and len(source['sha256']) == 64 and source['review_date'] == '2026-12-13'
        assert source['limited_use'] == 'qualitative harm, source/path controls or conditional hearing protection; no numerical safe-exposure advice'
    for source, expected in zip(sources[3:], ['f2091d4186524aac408191d9b4a2d04412c6d54798cae1a26c73728ea212bf86', '884069da6c924acb27b966ea20b9c7a4d8f0d6dfc828c80cd252aa72bf990340']):
        assert set(source) == {'id', 'cached_pdf_sha256', 'cached_pdf_bytes', 'fresh_download_this_slice', 'printed_page', 'page_image', 'page_image_sha256', 'actually_viewed', 'source_use'}
        assert source['cached_pdf_sha256'] == expected and source['fresh_download_this_slice'] is False
        assert source['printed_page'] == 17 and source['actually_viewed'] is True and len(source['page_image_sha256']) == 64
    assert data['errors'] == []
    check_noise_flows(data, data['flows'])
    images = data['image_reviews']
    assert len(images) == 22 and {(i['width'], i['state']) for i in images} == {(w, s) for w in [320, 1280] for s in SHOWN}
    assert len({i['sha256'] for i in images}) == 22 and all(i['actually_viewed'] is True and i['review'].strip() for i in images)
    validation = data['validation']
    stats(validation['new_browser']['stats'], 18)
    stats(validation['related_old_browser']['stats'], 14)
    stats(validation['old_layout_and_new_pre_history_browser']['stats'], 22)
    stats(validation['package_normal']['stats'], 12)
    version = dict(schema_version=1, revision=data['observed_revision'], site_files_modified=False)
    assert validation['package_normal']['before'] == validation['package_normal']['after'] == version
    assert (validation['normal_cases'], validation['configuration_skipped'], validation['diagnostic_cases'], validation['packaged_file_subpath_cases'], validation['site_files']) == (12, 0, 2, 4, 741)
    assert validation['default_full_executed_this_slice'] is False
    package = validation['packaged_native']
    assert package['observed_revision'] == data['observed_revision'] and package['environment'] == 'packaged-file-and-subpath' and package['errors'] == package['images'] == []
    check_noise_flows(data, package['flows'])
    assert data['finite_model'] == dict(complete_combinations=432, incomplete_combinations=768, qualifying_combinations=3, first_complete_attempt_preserved=True, edits_revoke_current_check=True, explicit_submission_required=True, new_round_keeps_prior_submission=True)
    assert data['boundaries'] == dict(national_curriculum_denominator=None, attainment_percentage=None, actual_sound_level_measured=False, real_noise_reduction_verified=False, actual_hearing_protection_verified=False, real_noise_investigation_observed=False, real_physical_experiment_observed=False, real_attitude_attainment=False, whole_motion_theme_mapped=False, noise_task_writes_subject_progress=False, noise_history_persisted_across_reload=False, echo_is_independent_speed_measurement=False)
    return data


def current_noise_sha(root, prior):
    data = check_noise_control(root)
    assert prior == data['updated_topic']['prior_sha256']
    return data['updated_topic']['current_sha256']


def current_noise_echo_resources(root, prior):
    data = check_noise_control(root)
    parent = read(root, PARENT)
    old_paths = {PAGE, 'physics/middle/assets/common.js', 'physics/middle/assets/nav.js'}
    assert prior == {p: parent['loaded_sha256'][p] for p in old_paths}
    return {p: data['loaded_sha256'][p] for p in old_paths | NEW}


if __name__ == '__main__':
    check_noise_control()
    print('Noise control: given harm/control judgements are partial material; current seven files and native flows bound, sources, experiments and attainment distinct.')
