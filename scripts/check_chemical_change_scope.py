"""Retain selected chemical-change sources and dated normal/defect observations."""
from hashlib import sha256
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/middle-chemistry-reaction-ce25-source-2026-12-13.json'
MATERIAL = 'docs/assessments/middle-chemistry-reaction-materials-2026-12-13.json'
PRIOR = 'docs/assessments/middle-chemistry-composition-source-2026-12-12.json'
PRIOR_SHA = '3cc1b592405455381635328e6bed02ba3a7445d5e3c0bdc86a4c455818662b39'
MEANING_SHA = '94991cc0b31f55a8ef5ea1192ba7ac48c3206b1548afcc448adfcd5f20495dd5'
CONTENT = ['4.1', '4.2.1', '4.2.2', '4.3', '4.4', '4.5/(1)', '4.5/(2)']
ACADEMIC = [f'4/academic/{i}' for i in range(1, 7)]
FILES = {'chemistry/middle/index.html', 'chemistry/middle/06-equation.html',
         'chemistry/middle/assets/common.js', 'chemistry/middle/assets/nav.js'}
SHOWN = {'iron-conservation', 'carbonate-conservation', 'integer-completion',
         'water-worked-example', 'calcium-worked-example', 'directory-history',
         'fractional-accepted', 'fractional-false-completion'}


def read(name):
    return json.loads((ROOT / name).read_text())


def check_source(data):
    assert data['kind'] == 'CE25-selected-chemical-change-source'
    assert data['historical_composition_record'] == dict(
        path=PRIOR, sha256=PRIOR_SHA, recorded_school_status=403,
        historical_record_preserved=True)
    assert sha256((ROOT / PRIOR).read_bytes()).hexdigest() == PRIOR_SHA
    source = data['source']
    assert (source['status'], source['bytes'], source['pdf_pages'], source['sha256']) == (
        200, 42361845, 83, 'faac3762fd3ceab7e023728bf58b247a6ded7ea5e2b329823fdb0cafa2dfab9f')
    assert source['host_kind'] == 'school-public-mirror'
    assert source['national_same_file_publication_verified'] is False
    assert source['fresh_full_body_download_this_slice'] is True
    old = data['historical_comparison']
    assert (old['bytes'], old['pdf_pages'], old['sha256']) == (
        19780532, 87, '8e04592efba9a6baf41ebf6970d868f2461fbd8e43328fb2ddb57165aa0c2b5c')
    assert old['host_kind'] == 'education-ministry' and old['edition'] == '2022年版'
    assert old['fresh_download_this_slice'] is False and old['read_from_verified_cache_this_slice']
    assert old['whole_edition_compared'] is False and old['selected_content_identical'] is False
    assert old['academic_2_writing_required_in_both'] is True
    assert 'meaning and writing rules' in old['added_to_ce25_4_2_2']
    assert old['other_selected_meanings_retained_with_minor_wording'] is True
    for record, pages, offset in [(source, [29, 30, 31, 32, 33, 1, 2, 3], 3),
                                  (old, [33, 34, 35, 36, 37], 7)]:
        images = record['page_images_actually_viewed']
        assert [i['pdf_page'] for i in images] == pages
        assert all(i['actually_viewed'] is True and len(i['sha256']) == 64 for i in images)
        assert all(i['printed_page'] == i['pdf_page'] - offset for i in images if 'printed_page' in i)
    scans = data['supplementary_scans']
    assert scans['host_kind'] == 'third-party-repost' and scans['whole_book_identity_verified'] is False
    assert [i['printed_page'] for i in scans['images']] == [29, 30]
    assert all(i['status'] == 200 and i['actually_viewed'] for i in scans['images'])
    assert data['structural_headings'] == ['4.2', '4.5']
    assert [r['locator'] for r in data['content']] == CONTENT
    assert [r['locator'] for r in data['academic']] == ACADEMIC
    assert all(r['material_status'] is None and r['primary'] == '4'
               for r in data['content'] + data['academic'])
    assert all(r['printed_pages'] == [28] and r['pdf_pages'] == [31]
               and r['scope'] == 'whole-chemical-change-theme; selected-page mapping is only a sub-scope'
               for r in data['academic'])
    semantic = {k: data[k] for k in ['content', 'academic', 'teaching_context']}
    assert sha256(json.dumps(semantic, ensure_ascii=False, sort_keys=True,
                            separators=(',', ':')).encode()).hexdigest() == MEANING_SHA
    assert data['boundaries'] == dict(national_curriculum_denominator=None,
        attainment_percentage=None, source_index_assigns_material_credit=False,
        global_stage_mapping_complete=False, real_learner_attainment=False)


def saved_topic(raw):
    record = json.loads(raw)
    assert set(record) == {'06-equation'}
    assert type(record['06-equation']) is int and record['06-equation'] > 0


def stats(record):
    assert tuple(record[k] for k in ['expected', 'unexpected', 'skipped', 'flaky']) == (8, 0, 0, 0)


def check_flows(flows, diagnostic, revision, loaded):
    assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}
    for flow in flows:
        assert flow['before'] == flow['after'] == revision and not flow['faultInjection']
        assert flow['normalNative'] is (not diagnostic)
        assert flow['purpose'] == ('edge-input-diagnostic' if diagnostic else 'normal-given-learning-controls')
        assert {i['path']: i['sha256'] for i in flow['loaded']} == loaded
        states = {s['label']: s for s in flow['states']}
        for state in states.values():
            assert state['geometry']['root'] == state['geometry']['viewport'] == flow['width']
        if diagnostic:
            assert set(states) == {'fractional-accepted', 'fractional-false-completion'}
            first, last = states['fractional-accepted'], states['fractional-false-completion']
            assert first['coefficients'] == ['2.9', '1.9', '2.9']
            assert last['coefficients'] == ['2.9', '1.9', '1.9', '1.9']
            assert first['stored'] is None and (first['balanceScore'], last['balanceScore']) == ('1/1', '3/3')
            assert all('配平成功' in s['balanceFeedback']
                       and all(v['stepMismatch'] for v in s['coefficient_validity']) for s in states.values())
            saved_topic(last['stored'])
            continue
        assert set(states) == {'iron-conservation', 'carbonate-conservation',
            'integer-1', 'integer-2', 'integer-3', 'water-worked-example',
            'calcium-worked-example', 'reload-history'}
        assert '216 = 216' in states['iron-conservation']['mass']
        assert '173 = 173' in states['carbonate-conservation']['mass']
        for n, values in enumerate([['2', '1', '2'], ['3', '2', '1'], ['2', '1', '1', '1']], 1):
            item = states[f'integer-{n}']
            assert item['coefficients'] == values and '配平成功' in item['balanceFeedback']
            assert all(not v['has_label'] for v in item['coefficient_validity'])
            if n < 3:
                assert item['stored'] is None
        saved = states['integer-3']['stored']; saved_topic(saved)
        for name, result, score in [('water', '18.00 g', '1/1'), ('calcium', '56.00 g', '2/2')]:
            item = states[name + '-worked-example']
            assert result in item['calculation'] and item['calculationScore'] == score and item['stored'] == saved
        assert states['reload-history']['stored'] == saved and states['reload-history']['balanceScore'] == '0/0'
        if flow['width'] == 320:
            assert states['iron-conservation']['geometry']['canvasWidth'] == 246


def check_material(data, source, bind_bytes=True):
    check_source(source)
    assert data['source'] == dict(path=Path(SOURCE).name, sha256=sha256((ROOT / SOURCE).read_bytes()).hexdigest())
    assert data['scope'] == 'selected-equation-page-only; not a whole-theme or whole-stage conclusion'
    assert data['runtime_changed_by_this_slice'] == data['errors'] == []
    loaded = data['loaded_sha256']; assert set(loaded) == FILES
    if bind_bytes:
        for file, digest in loaded.items():
            assert sha256((ROOT / file).read_bytes()).hexdigest() == digest, file
    check_flows(data['flows'], False, data['observed_public_revision'], loaded)
    check_flows(data['diagnostic_flows'], True, data['observed_public_revision'], loaded)
    assert [(r['locator'], r['status']) for r in data['content']] == list(zip(CONTENT, ['partial'] * 4 + ['unmapped'] * 3))
    assert all(r['provided'].strip() and r['open'].strip() and r['scope'] == 'selected-equation-page-only' for r in data['content'])
    assert [(r['locator'], r['status']) for r in data['academic']] == list(zip(ACADEMIC, ['unmapped', 'partial', 'unmapped', 'partial', 'unmapped', 'unmapped']))
    assert all(r['scope'] == 'selected-equation-page-only; not a whole-theme conclusion'
               and r['real_learner_attainment'] is False for r in data['academic'])
    images = data['image_reviews']
    assert len(images) == 16 and {(i['width'], i['state']) for i in images} == {(w, s) for w in [320, 1280] for s in SHOWN}
    assert all(i['actually_viewed'] is True and len(i['sha256']) == 64 and i['review'].strip() for i in images)
    assert all(i['diagnostic'] is i['state'].startswith('fractional-') for i in images)
    assert data['operation_limits'] == dict(fractional_coefficients_truncated_and_accepted=True,
        three_fractional_problems_store_completion=True, minimum_integer_ratio_required_by_text_but_not_enforced=True,
        coefficient_inputs_have_associated_names=False, automatic_calculation_requires_learner_unknown_answer=False,
        automatic_calculation_displayed_as_accuracy=True, coefficient_weighted_mass_labeled_M=True,
        fixed_mass_animation_is_measured_experiment=False, root_overflow_at_320=False,
        canvas_width_at_320=246, small_canvas_text_fully_accepted=False,
        completion_storage_type='positive-integer-timestamp')
    validation = data['validation']
    assert validation['normal_public_cases'] == 8 and validation['site_files'] == 741
    assert validation['pre_source_normal_four_resource_bytes_equivalent'] is True
    assert validation['default_full_executed_this_slice'] is False
    stats(validation['pre_source_normal_stats'])
    package = validation['package_normal']; stats(package['stats'])
    assert package['observed_revision'] == data['candidate_revision']
    assert package['manifest'] == package['after_manifest'] == dict(
        schema_version=1, revision=data['candidate_revision'], site_files_modified=False)
    native = validation['packaged_native']
    assert native['observed_revision'] == data['candidate_revision'] and native['images'] == native['errors'] == []
    assert native['environment'] == 'packaged-file-and-subpath'
    check_flows(native['flows'], False, data['candidate_revision'], loaded)
    check_flows(native['diagnostic_flows'], True, data['candidate_revision'], loaded)
    assert {(f['width'], f['entry']) for f in native['flows'] + native['diagnostic_flows']} == {(1280, 'file'), (320, 'HTTP subpath')}
    assert data['boundaries'] == dict(national_curriculum_denominator=None,
        attainment_percentage=None, real_physical_experiment_observed=False,
        independent_calculation_attainment=False, whole_chemical_change_theme_mapped=False,
        current_page_repaired_by_audit=False, real_learner_attainment=False)


def check_current_chemical_change_scope():
    # Preserve the dated defect observation; bind the explicit current repair separately.
    check_material(read(MATERIAL), read(SOURCE), bind_bytes=False)
    from check_equation_integrity_evidence import check_current_equation_integrity
    check_current_equation_integrity()


if __name__ == '__main__':
    check_current_chemical_change_scope()
    print('Chemical-change audit: selected source credit remains unknown; four partial content entries and two partial academic entries are bounded to one page, with observed fractional false completion still open.')
