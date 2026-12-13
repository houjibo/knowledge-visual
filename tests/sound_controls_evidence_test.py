"""Reject unsupported sound material updates even when receipt hashes are rewritten."""
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_sound_controls_evidence import (UPDATE, PAGE, MATERIAL, read, check_sound_controls,
                                         current_static_sound, current_echo_resources)


class SoundControlsEvidenceTest(unittest.TestCase):
    def reject(self, mutate):
        data = read(ROOT, UPDATE)
        mutate(data)
        with self.assertRaises(AssertionError):
            check_sound_controls(ROOT, data, bind_bytes=False)

    def test_current_review_and_bounded_routes(self):
        data = check_sound_controls(bind_bytes=False)
        from check_noise_control_evidence import check_noise_control
        current = check_noise_control()
        parent = read(ROOT, MATERIAL)
        self.assertEqual(current_static_sound(ROOT, parent['loaded_sha256'][PAGE]), current['loaded_sha256'][PAGE])
        prior = {p: parent['loaded_sha256'][p] for p in [PAGE, 'physics/middle/assets/common.js', 'physics/middle/assets/nav.js']}
        self.assertEqual(current_echo_resources(ROOT, prior)[PAGE], current['loaded_sha256'][PAGE])

    def test_dated_observation_and_source_pins(self):
        self.reject(lambda d: d['historical_sha256'].update({MATERIAL: '0' * 64}))

    def test_unknown_predecessor_cannot_rebind_static_sound(self):
        with self.assertRaises(AssertionError):
            current_static_sound(ROOT, '0' * 64)

    def test_unknown_predecessor_cannot_rebind_echo(self):
        with self.assertRaises(AssertionError):
            current_echo_resources(ROOT, {PAGE: '0' * 64})

    def test_complete_current_dependencies(self):
        self.reject(lambda d: d['loaded_sha256'].pop('physics/middle/assets/nav.js'))

    def test_rewritten_receipts_still_need_current_bytes(self):
        def rewrite(d):
            d['loaded_sha256'][PAGE] = d['updated_topic']['current_sha256'] = '0' * 64
            for flow in d['flows'] + d['validation']['packaged_native']['flows']:
                for resource in flow['loaded']:
                    if resource['path'] == PAGE:
                        resource['sha256'] = '0' * 64
        self.reject(rewrite)

    def test_visible_echo_values_cannot_be_clipped(self):
        self.reject(lambda d: d['flows'][1]['observed']['states'][5]['rangeBounds'][0].update(right=340))

    def test_root_width_does_not_replace_panel_bounds(self):
        self.reject(lambda d: d['flows'][1]['observed']['states'][5]['panel'].update(scroll=359))

    def test_navigation_cannot_obscure_content(self):
        self.reject(lambda d: d['flows'][1]['observed']['geometry'].update(navigationPosition='fixed'))

    def test_instrumented_text_check_not_normal_learning(self):
        self.reject(lambda d: d['diagnostics'].update(normal_learning_evidence=True))

    def test_small_or_missing_text_variant(self):
        self.reject(lambda d: d['diagnostics']['summary'][0].update(minimum_glyph_height_css_px=4.92))
        self.reject(lambda d: d['diagnostics']['summary'][0]['scene_labels'].pop())

    def test_unviewed_picture(self):
        self.reject(lambda d: d['image_reviews'][0].update(actually_viewed=False))

    def test_fault_injection_cannot_replace_native_flow(self):
        self.reject(lambda d: d['flows'][0].update(faultInjection=True))

    def test_quiz_does_not_store_boolean_or_first_attempt_attainment(self):
        self.reject(lambda d: d['flows'][0]['observed']['states'][10].update(stored='{"sound":true}'))
        self.reject(lambda d: d['operation_limits'].update(finite_quiz_preserves_first_attempt_history=True))

    def test_skipped_case_not_a_pass(self):
        self.reject(lambda d: d['validation']['package_normal']['stats'].update(skipped=1))

    def test_source_credit_cannot_be_promoted(self):
        self.reject(lambda d: d['content'][0].update(status='verified'))
        self.reject(lambda d: d['academic'][2].update(status='partial'))
        self.reject(lambda d: d.update(attained_skills=['探究']))

    def test_echo_is_not_an_independent_speed_experiment(self):
        self.reject(lambda d: d['boundaries'].update(echo_is_independent_speed_measurement=True))

    def test_noise_and_attitude_remain_unobserved(self):
        self.reject(lambda d: d['boundaries'].update(noise_harm_and_control_material='partial'))
        self.reject(lambda d: d['boundaries'].update(real_attitude_attainment=True))


if __name__ == '__main__':
    unittest.main()
