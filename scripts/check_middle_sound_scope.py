"""Check the selected sound source and finite material, including observed operation gaps."""
from hashlib import sha256
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/middle-physics-sound-ce25-source-2026-12-13.json'
MATERIAL = 'docs/assessments/middle-physics-sound-materials-2026-12-13.json'
LEDGER = 'openspec/changes/curriculum-source-gap-baseline/ce25-middle-physics-source-ledger.json'
LEDGER_SHA = 'e7b5e91133dd9fabdf8429ad94a181aadfa20264a0a05cdafbd45438b6812256'
MEANING_SHA = 'ea0ef5e2f6f1a98d04f8c2e801abbd470662e39af3c3b8d4a8d79efeeecf9109'
FILES = {'physics/middle/index.html', 'physics/middle/sound.html', 'physics/middle/assets/common.js', 'physics/middle/assets/nav.js'}
ACADEMIC = [f'2/academic/({i})' for i in range(1, 5)]
SHOWN = {'air', 'vacuum', 'echo-return', 'tone', 'quiz-first-wrong', 'quiz-finite-complete'}
STATES = SHOWN | {'water', 'solid', 'echo-default', 'quiz-corrected-once', 'quiz-four', 'reload-history'}
def read(name):
    return json.loads((ROOT / name).read_text())
def check_source(data):
    assert data['kind'] == 'CE25-selected-sound-source'
    assert data['parent_ledger'] == dict(path=LEDGER, sha256=LEDGER_SHA)
    assert sha256((ROOT / LEDGER).read_bytes()).hexdigest() == LEDGER_SHA, 'historical source ledger changed'
    source = data['source']
    assert source['host_kind'] == 'school-public-mirror' and source['national_same_file_publication_verified'] is False
    assert (source['sha256'], source['bytes'], source['pdf_pages']) == ('f2091d4186524aac408191d9b4a2d04412c6d54798cae1a26c73728ea212bf86', 65731199, 67)
    assert source['read_from_verified_cache_this_slice'] and source['fresh_full_body_download_this_slice'] is False
    old = data['historical_comparison']
    assert (old['host_kind'], old['http_status'], old['sha256'], old['bytes'], old['pdf_pages']) == ('education-ministry', 200, '884069da6c924acb27b966ea20b9c7a4d8f0d6dfc828c80cd252aa72bf990340', 16259415, 71)
    assert old['selected_content'] == ['2.3.1', '2.3.2'] and old['selected_academic'] == ACADEMIC
    assert old['selected_meaning_retained'] and old['whole_edition_comparison_complete'] is False and old['complete_teaching_tips_comparison'] is False
    for record, pages, offset in [(source, [19,20,22,23,24], 3), (old, [23,24,26,27], 7)]:
        images = record['page_images_actually_viewed']
        assert [i['pdf_page'] for i in images] == pages
        assert all(i['printed_page'] == i['pdf_page'] - offset and i['actually_viewed'] is True and len(i['sha256']) == 64 for i in images)
    assert [r['locator'] for r in data['content']] == ['2.3.1', '2.3.2']
    for row, printed, pdf in zip(data['content'], [16,17], [19,20]):
        assert row['parent'] == '2.3' and row['primary'] == '2'
        assert row['printed_pages'] == [printed] and row['pdf_pages'] == [pdf] and row['material_status'] is None
    assert [r['locator'] for r in data['academic']] == ACADEMIC
    for row in data['academic']:
        assert row['material_status'] is None and row['printed_pages'] == [19] and row['pdf_pages'] == [22]
        assert row['scope'] == 'whole-motion-and-interaction-theme; any sound mapping is only a selected sub-scope'
    semantic = {k:data[k] for k in ['content', 'academic', 'teaching_context']}
    digest = sha256(json.dumps(semantic, ensure_ascii=False, sort_keys=True, separators=(',',':')).encode()).hexdigest()
    assert digest == MEANING_SHA, 'reviewed source meaning or context changed'
    assert data['boundaries'] == dict(national_curriculum_denominator=None, attainment_percentage=None, source_index_assigns_material_credit=False, global_stage_mapping_complete=False, real_learner_attainment=False)

def stats(record, count):
    assert tuple(record[k] for k in ['expected','unexpected','skipped','flaky']) == (count,0,0,0)

def check_material(data, source, bind_bytes=True):
    check_source(source)
    assert data['source'] == dict(path=Path(SOURCE).name, sha256=sha256((ROOT / SOURCE).read_bytes()).hexdigest())
    assert data['runtime_changed_by_this_slice'] == [] and data['errors'] == []
    assert set(data['loaded_sha256']) == FILES
    if bind_bytes:
        for name, digest in data['loaded_sha256'].items():
            assert sha256((ROOT / name).read_bytes()).hexdigest() == digest, name
    rows = data['content']
    assert [(r['locator'],r['status']) for r in rows] == [('2.3.1','partial'), ('2.3.2','partial')]
    assert [(r['local_id'],r['status']) for r in rows[1]['diagnostics']] == [('characteristics','partial'), ('modern-applications','partial'), ('noise-harm','unmapped'), ('noise-control','unmapped')]
    assert rows[0]['diagnostics'] == [dict(local_id='vibration-and-propagation-conditions', status='partial', evidence_scope='given-simulation-and-finite-quiz', real_experiment=False)]
    assert all(r['provided'].strip() and r['open'].strip() for r in rows)
    academic = data['academic']
    assert [(r['locator'],r['status']) for r in academic] == list(zip(ACADEMIC, ['partial','partial','unmapped','unmapped']))
    assert all(r['scope'] == 'selected-sound-page-only; not a whole-theme conclusion' and r['real_learner_attainment'] is False for r in academic)
    assert data['separate_contexts'] == dict(example_1_2_physical_experiment='unmapped-within-selected-sound-page', example_3_ultrasound_technical_applications='partial-names-and-given-echo-only', example_4_noise_reduction_and_care='unmapped-within-selected-sound-page', activity_2_community_investigation_and_proposals='unmapped-within-selected-sound-page', activities_are_additional_numbered_content=False)
    flows = data['flows']
    assert len(flows) == 2 and {f['width'] for f in flows} == {320,1280}
    for flow in flows:
        assert flow['before'] == flow['after'] == data['observed_public_revision'] and flow['normalNative'] and not flow['faultInjection']
        assert {i['path']:i['sha256'] for i in flow['loaded']} == data['loaded_sha256']
        observed = flow['observed']; states = {s['label']:s for s in observed['states']}
        assert set(states) == STATES
        for medium in ['air','water','solid']:
            assert states[medium]['medium'] == medium and states[medium]['ringCount'] > 0
        assert (states['vacuum']['ringCount'], states['vacuum']['particleCount']) == (0,0)
        assert '340.0 m/s' in states['echo-default']['echo'] and '1.00 秒' in states['echo-default']['echo']
        assert all(t in states['echo-return']['echo'] for t in ['325.0 m/s','3.08 秒','声波已返回'])
        tone = states['tone']
        assert (tone['frequency'],tone['amplitude'],tone['wave'],tone['toneButton']) == ('1000','100','saw','播放波形') and '波长约 0.34 m' in tone['tone']
        assert observed['pausedToneBefore'] == observed['pausedToneAfter']
        for label, correct in [('quiz-first-wrong',0), ('quiz-corrected-once',1), ('quiz-four',4)]:
            state = states[label]
            assert f'已答对 {correct} / 5' in state['quiz'] and state['stored'] is None
        assert '再想想' in states['quiz-first-wrong']['quizFeedback']
        saved = states['quiz-finite-complete']; stored = json.loads(saved['stored'])
        assert '已答对 5 / 5' in saved['quiz'] and '已保存' in saved['quiz']
        assert set(stored) == {'sound'} and type(stored['sound']) is int and stored['sound'] > 0, 'legacy physics stores a timestamp, not a boolean'
        fresh = states['reload-history']
        assert fresh['stored'] == saved['stored'] and '已答对 0 / 5' in fresh['quiz'] and '已保存' in fresh['quiz']
        geometry = observed['geometry']
        assert geometry['rootScroll'] == geometry['viewport'] == flow['width']
        assert geometry['hasAccessibleName'] is False and geometry['hasKeyboardTabstop'] is False
        if flow['width'] == 320:
            assert geometry['canvasWidth'] == 246 and geometry['intrinsicWidth'] == 700
    images = data['image_reviews']
    assert len(images) == 12 and {(i['width'],i['state']) for i in images} == {(w,s) for w in [320,1280] for s in SHOWN}
    assert all(i['actually_viewed'] is True and len(i['sha256']) == 64 and i['review'].strip() for i in images)
    extra = data['supplementary_review']; probe = extra['probe']
    assert probe['revision'] == data['observed_public_revision'] and probe['before'] == probe['after']
    for phase in ['initial','focused']:
        item = probe[phase]; panel = item['panel']
        assert item['viewport'] == item['root'] == 320 and panel['clientWidth'] == 278 and panel['scrollWidth'] == 359
        assert all(row['children'][-1]['right'] > panel['right'] for row in item['rows']), 'inner panel clipping must not be erased by a root-width check'
    assert len(extra['images']) == 2 and all(i['actually_viewed'] and len(i['sha256']) == 64 and i['review'].strip() for i in extra['images'])
    limits = data['operation_limits']
    assert limits == dict(root_page_overflow_at_320=False, inner_speed_panel_overflow_at_320=True, canvas_width_at_320=246, intrinsic_canvas_width=700, nominal_14_unit_canvas_font_css_pixels_at_320=14*246/700, canvas_has_accessible_name=False, canvas_has_keyboard_tabstop=False, drum_has_separate_keyboard_button=False, narrow_echo_screenshot_is_complete_layout_proof=False, finite_quiz_preserves_first_attempt_history=False, physics_completion_storage_type='positive-integer-timestamp')
    validation = data['validation']
    assert (validation['normal_public_cases'], validation['site_files']) == (8,738)
    assert validation['pre_source_normal_runtime_equivalent_for_four_files'] and validation['default_full_executed_this_slice'] is False
    stats(validation['pre_source_normal']['stats'],8); stats(validation['package_normal']['stats'],8)
    package = validation['package_normal']
    assert package['observed_revision'] == data['candidate_revision'] and package['manifest'] == dict(schema_version=1, revision=data['candidate_revision'], site_files_modified=False)
    native = validation['packaged_native']
    assert native['observed_revision'] == data['candidate_revision'] and native['errors'] == native['images'] == [] and len(native['flows']) == 2
    for f in native['flows']:
        assert f['before'] == f['after'] == data['candidate_revision'] and f['normalNative'] and not f['faultInjection']
        assert {i['path']:i['sha256'] for i in f['loaded']} == data['loaded_sha256']
    assert data['boundaries'] == dict(national_curriculum_denominator=None, attainment_percentage=None, real_physical_experiment_observed=False, real_noise_investigation_observed=False, real_attitude_attainment=False, whole_motion_theme_mapped=False, current_page_repaired_by_audit=False)

def check_sound_scope():
    source = read(SOURCE)
    # Keep the dated audit intact; the current operation review binds all four files.
    check_material(read(MATERIAL), source, bind_bytes=False)
    from check_sound_controls_evidence import check_current_sound_controls
    check_current_sound_controls(ROOT)

if __name__ == '__main__':
    check_sound_scope()
    print('Sound audit: two partial content entries, selected whole-theme material limits and known operation gaps; sources remain uncredited and attainment unknown.')
