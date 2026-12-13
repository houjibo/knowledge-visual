"""Keep finite noise choices distinct from measured protection, investigation and attainment."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_noise_control_evidence import (UPDATE, PARENT, PAGE, NEW, check_noise_control,
                                        current_noise_sha, current_noise_echo_resources, read)


class NoiseControlEvidenceTest(unittest.TestCase):
    def reject(self, change):
        data = read(ROOT, UPDATE)
        change(data)
        with self.assertRaises(AssertionError):
            check_noise_control(ROOT, data)

    def state(self, data, label, width=320):
        return next(s for f in data['flows'] if f['width'] == width for s in f['observed']['noiseStates'] if s['label'] == label)

    def test_current_seven_files_and_explicit_routes(self):
        data = check_noise_control()
        parent = read(ROOT, PARENT)
        self.assertEqual(current_noise_sha(ROOT, parent['loaded_sha256'][PAGE]), data['loaded_sha256'][PAGE])
        old = {p: parent['loaded_sha256'][p] for p in [PAGE, 'physics/middle/assets/common.js', 'physics/middle/assets/nav.js']}
        self.assertEqual(set(current_noise_echo_resources(ROOT, old)), set(old) | NEW)

    def test_parent_observation_must_remain_unchanged(self):
        self.reject(lambda d: d['parent_material'].update(sha256='0' * 64))

    def test_dated_source_map_not_rewritten(self):
        self.reject(lambda d: d['historical_sha256'].update({'docs/plans/curriculum-crosswalks/middle-physics-measurement-ce25.json': '0' * 64}))

    def test_complete_current_dependency_set(self):
        self.reject(lambda d: d['loaded_sha256'].pop('physics/middle/assets/noise-control.css'))

    def test_recomputed_receipts_still_bind_current_file(self):
        def rewrite(d):
            d['loaded_sha256'][PAGE] = d['updated_topic']['current_sha256'] = '0' * 64
            for f in d['flows'] + d['validation']['packaged_native']['flows']:
                for r in f['loaded']:
                    if r['path'] == PAGE:
                        r['sha256'] = '0' * 64
        self.reject(rewrite)

    def test_source_context_cannot_add_attainment(self):
        self.reject(lambda d: d['source_review'][0].update(attainment_claim=True))
        self.reject(lambda d: d['source_review'][3].update(fresh_download_this_slice=True))

    def test_incomplete_choice_is_not_first_attempt(self):
        self.reject(lambda d: self.state(d, 'noise-incomplete').update(first='已经答对'))

    def test_original_wrong_choices_survive_correction(self):
        self.reject(lambda d: self.state(d, 'noise-corrected').update(first=self.state(d, 'noise-corrected')['current']))

    def test_edit_requires_rechecking(self):
        self.reject(lambda d: self.state(d, 'noise-edited').update(current='当前已检查：合适'))

    def test_all_three_need_current_checked_result(self):
        self.reject(lambda d: self.state(d, 'noise-three').update(current='尚未检查'))

    def test_submission_is_explicit(self):
        self.reject(lambda d: self.state(d, 'noise-three').update(historyCount=1))

    def test_history_keeps_original_selections(self):
        self.reject(lambda d: self.state(d, 'noise-submitted').update(history='首答需订正；提交时的判断：合适。作用位置：声源处'))

    def test_new_round_is_distinct_from_history(self):
        self.reject(lambda d: self.state(d, 'noise-new-round').update(progress='第 1 轮：3 / 3 已显式提交'))

    def test_noise_does_not_overwrite_sound_timestamp(self):
        self.reject(lambda d: self.state(d, 'noise-submitted').update(stored='{"sound":true}'))

    def test_inner_overflow_not_hidden_by_root_width(self):
        self.reject(lambda d: self.state(d, 'noise-corrected')['geometry'].update(scroll=400))

    def test_native_and_image_review_are_required(self):
        self.reject(lambda d: d['flows'][0].update(faultInjection=True))
        self.reject(lambda d: d['image_reviews'][0].update(actually_viewed=False))

    def test_diagnostic_and_package_cases_not_normal_count(self):
        self.reject(lambda d: d['validation'].update(normal_cases=18))
        self.reject(lambda d: d['validation']['package_normal']['stats'].update(skipped=1))

    def test_finite_task_not_measured_protection_or_investigation(self):
        for key in ['actual_sound_level_measured', 'real_noise_reduction_verified', 'actual_hearing_protection_verified', 'real_noise_investigation_observed', 'real_attitude_attainment']:
            self.reject(lambda d: d['boundaries'].update({key: True}))

    def test_source_and_material_credit_stay_separate(self):
        self.reject(lambda d: d['content'][1].update(status='verified'))
        self.reject(lambda d: d['academic'][2].update(status='partial'))
        self.reject(lambda d: d['separate_contexts'].update(activity_2_community_or_worksite_investigation='partial'))

    def test_no_global_denominator_or_extra_attainment_field(self):
        self.reject(lambda d: d['boundaries'].update(attainment_percentage=1))
        self.reject(lambda d: d.update(attained_skills=['噪声调查']))

    def test_unknown_static_predecessor_cannot_rebind(self):
        with self.assertRaises(AssertionError):
            current_noise_sha(ROOT, '0' * 64)


if __name__ == '__main__':
    unittest.main()
