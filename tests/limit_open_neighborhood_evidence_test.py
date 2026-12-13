"""Reject widened mathematics or source-coverage claims in the current ε–δ review."""
import copy
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import check_limit_open_neighborhood_evidence as guard


class LimitOpenNeighborhoodEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.data = guard.read(guard.MATERIAL)

    def reject(self, change, message):
        data = copy.deepcopy(self.data)
        change(data)
        with self.assertRaisesRegex(AssertionError, message):
            guard.check_current_limit_open_neighborhood(data)

    def test_current_review_and_historical_routes(self):
        guard.check_current_limit_open_neighborhood()
        import check_limit_quiz_evidence as quiz
        import check_university_calculus_scope as calculus
        quiz.check_current_limit_quiz(bind_bytes=False)
        calculus.check_calculus_material(bind_bytes=False)
        calculus.check_current_materials()

    def test_current_runtime_change_requires_new_review(self):
        original = Path.read_bytes
        for name in (guard.PAGE, guard.MODEL, guard.QUIZ_MODEL, 'math/uni/assets/common.js'):
            target = ROOT / name
            with patch.object(Path, 'read_bytes', lambda path: b'changed runtime' if path == target else original(path)):
                with self.assertRaisesRegex(AssertionError, 'new current material review'):
                    guard.check_current_limit_open_neighborhood()

    def test_new_source_record_and_dated_predecessors_are_bound(self):
        self.reject(lambda d: d['open_neighborhood_reading'].__setitem__('sha256', '0' * 64), 'new mathematical reading scope')
        self.reject(lambda d: d['source_scope'].__setitem__('sha256', '0' * 64), 'source/review binding')
        self.reject(lambda d: d['prior_review'].__setitem__('sha256', '0' * 64), 'prior review')

    def test_strict_neighborhood_contract_cannot_admit_endpoints_or_hole(self):
        self.reject(lambda d: d['mathematical_contract'].__setitem__('neighborhood', '0 ≤ |x−x₀| ≤ δ'), 'mathematical boundary contract')
        self.reject(lambda d: d['mathematical_contract'].__setitem__('rational_hole_remains_out_of_original_domain', False), 'mathematical boundary contract')

    def test_finite_grid_miss_cannot_be_labeled_a_proof(self):
        self.reject(lambda d: d['flows'][0]['states'][4].__setitem__('state', 'certified'), 'finite grid miss cannot prove')
        self.reject(lambda d: d['flows'][0]['states'][4].__setitem__('observation', '所有邻域点均成立'), 'finite sample was described as proof')

    def test_real_counterexample_and_equal_open_endpoint_are_distinct(self):
        self.reject(lambda d: d['flows'][0]['states'][3].__setitem__('state', 'certified'), 'counterexample')
        self.reject(lambda d: d['flows'][0]['states'][1]['proof'].__setitem__(1, '端点包含在条件中'), 'strict endpoint proof')

    def test_visual_evidence_requires_all_directly_reviewed_images(self):
        self.reject(lambda d: d['ordinary_image_review'].__setitem__('approved', False), 'ordinary image approval')
        self.reject(lambda d: d['image_reviews'][0].__setitem__('actually_viewed', False), 'actual image review missing')
        self.reject(lambda d: d['missing_model_diagnostic']['image_reviews'].pop(), 'image scope changed')

    def test_missing_model_diagnostic_is_not_called_normal_use(self):
        self.reject(lambda d: d['missing_model_diagnostic']['report']['flows'][0].__setitem__('normalNative', True), 'fault')
        self.reject(lambda d: d['missing_model_diagnostic']['report']['flows'][0]['states'][0].__setitem__('sliderCount', 5), 'missing-model diagnostic')

    def test_source_materials_stay_partial_and_course_outcomes_unmapped(self):
        self.reject(lambda d: d['selected_session_audits'][0].__setitem__('status', 'verified'), 'source status')
        self.reject(lambda d: d['concept_audits'][0].__setitem__('status', 'partial'), 'unreviewed course outcomes')
        self.reject(lambda d: d['course_goal_audits'][0].__setitem__('status', 'partial'), 'unreviewed course outcomes')

    def test_narrow_controls_remain_inside_viewport(self):
        def move(data):
            geometry = next(s for s in data['flows'][1]['states'] if s['label'] == 'small-square-controls')['geometry']
            geometry['controls'][0]['right'] = 370
        self.reject(move, 'outside viewport')

    def test_recomputed_fingerprint_cannot_invent_observations(self):
        def invent(data):
            data['flows'][0]['states'][0]['result'] = '全邻域证明'
            data['observation_fingerprint_sha256'] = guard.fingerprint(data, guard.OBSERVATION_KEYS)
        self.reject(invent, 'even after recomputing')

    def test_browser_package_and_model_counts_are_fixed(self):
        self.reject(lambda d: d['validation']['related_stats'].__setitem__('skipped', 1), 'related browser executed test scope')
        self.reject(lambda d: d['validation']['package_normal']['stats'].__setitem__('expected', 0), 'package browser executed test scope')
        self.reject(lambda d: d['validation']['model'].__setitem__('automatic_cases', 2), 'model cases or independent points')
        self.reject(lambda d: d['validation']['static_check'].__setitem__('passed', False), 'default static gate did not pass')

    def test_finite_slice_is_not_curriculum_coverage_or_attainment(self):
        self.reject(lambda d: d['boundaries'].__setitem__('source_status_upgrade', True), 'curriculum coverage or learner attainment')
        self.reject(lambda d: d['boundaries'].__setitem__('coverage_percentage', 20), 'curriculum coverage or learner attainment')


if __name__ == '__main__':
    unittest.main()
