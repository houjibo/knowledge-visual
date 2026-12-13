"""Independent refusals for a reference outline and dated learner-visible gaps."""
import copy
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import check_university_calculus_scope as guard


class CalculusScopeTest(unittest.TestCase):
    def setUp(self):
        self.source = json.loads((ROOT / guard.SOURCE).read_text())
        self.material = json.loads((ROOT / guard.MATERIAL).read_text())

    def reject_source(self, change, message):
        data = copy.deepcopy(self.source)
        change(data)
        with self.assertRaisesRegex(AssertionError, message):
            guard.check_source(data)

    def reject_material(self, change, message):
        data = copy.deepcopy(self.material)
        change(data)
        with self.assertRaisesRegex(AssertionError, message):
            guard.check_calculus_material(data, bind_bytes=False)

    def test_actual_source_and_bounded_material(self):
        guard.check_source()
        guard.check_current_materials()

    def test_missing_source_unit_is_rejected(self):
        self.reject_source(lambda d: d['units'].pop(), 'unit identity')

    def test_missing_teaching_part_is_rejected(self):
        self.reject_source(lambda d: d['parts'].pop(), 'part identity')

    def test_duplicate_or_omitted_session_is_rejected(self):
        self.reject_source(lambda d: d['sessions'].pop(), 'session omitted')
        self.reject_source(lambda d: d['sessions'].__setitem__(4, copy.deepcopy(d['sessions'][3])), 'session omitted')

    def test_session_cannot_be_moved_to_a_different_part(self):
        self.reject_source(lambda d: d['sessions'][3].__setitem__('parent_key', 'U1.B'), 'session parent')

    def test_final_exam_cannot_be_counted_inside_unit_five(self):
        self.reject_source(lambda d: d['sessions'][-1].__setitem__('parent_key', 'U5.B'), 'final material')

    def test_reviews_and_exams_are_not_teaching_parts(self):
        self.reject_source(lambda d: d['sessions'][20].__setitem__('role', 'session-index'), 'session role')
        self.reject_source(lambda d: d['unit_exam_groups'].append({'source_key': 'U5.EXAM'}), 'exam groups')

    def test_source_organization_does_not_claim_coverage(self):
        self.reject_source(lambda d: d['sessions'][3].__setitem__('material_coverage_status', 'verified'), 'no material coverage')

    def test_course_time_is_not_a_coverage_denominator(self):
        self.reject_source(lambda d: d['course'].__setitem__('hours_are_coverage_denominator', True), 'not a denominator')

    def test_national_and_global_claims_are_rejected(self):
        self.reject_source(lambda d: d.__setitem__('national_curriculum_credit', 1), 'not national coverage')
        self.reject_source(lambda d: d.__setitem__('global_stage_mapping_complete', True), 'not national coverage')

    def test_course_recording_and_assignment_dates_remain_separate(self):
        self.reject_source(lambda d: d['course'].__setitem__('lecture_recording_term', 'Fall 2010'), 'chronology')

    def test_unread_lectures_and_examples_cannot_be_claimed_read(self):
        self.reject_source(lambda d: d['organization_only_scope'].__setitem__('all_session_lectures_read', True), 'unread calculus')
        self.reject_source(lambda d: d['sessions'][3].__setitem__('worked_pdf_read', True), 'reading scope')

    def test_source_body_and_locator_identity_are_required(self):
        self.reject_source(lambda d: d['source_fetches'][0].__setitem__('sha256', '0' * 64), 'fetched body identity')
        self.reject_source(lambda d: d['source_fetches'][0].__setitem__('url', 'https://example.org'), 'fetched body identity')

    def test_self_recomputed_fingerprint_does_not_authorize_new_semantics(self):
        def change(data):
            data['sessions'][3]['paraphrase'] = 'complete general proof mastery'
            data['organization_fingerprint_sha256'] = guard.fingerprint(data, guard.STRUCT_KEYS)
        self.reject_source(change, 'even after recomputing')

    def test_selected_source_scope_and_own_parent_are_required(self):
        self.reject_material(lambda d: d['selected_session_audits'].pop(), 'selected material scope')
        self.reject_material(lambda d: d['selected_session_audits'][0].__setitem__('source_parent_key', 'U1.B'), 'own source meaning')

    def test_partial_material_is_not_full_skill_or_course_coverage(self):
        self.reject_material(lambda d: d['selected_session_audits'][0].__setitem__('status', 'verified'), 'partial material boundary')
        self.reject_material(lambda d: d['course_goal_audits'][0].__setitem__('status', 'partial'), 'unaudited concepts')
        self.reject_material(lambda d: d['worked_example_audits'][0].__setitem__('pdf_read', True), 'unread example')

    def test_gap_recording_does_not_claim_the_defects_were_fixed(self):
        self.reject_material(lambda d: d.__setitem__('known_defects_fixed', True), 'does not claim repair')

    def test_strict_open_endpoint_counterexample_cannot_be_reversed(self):
        self.reject_material(lambda d: d['counterexamples']['open_endpoint'].__setitem__('mathematical_condition_holds', False), 'strict endpoint')

    def test_one_repeated_answer_is_not_eight_distinct_answers(self):
        self.reject_material(lambda d: d['counterexamples']['repeated_first'].__setitem__('distinct_questions', 8), 'repeated-first observation')

    def test_reciprocal_one_sided_limits_cannot_be_merged(self):
        self.reject_material(lambda d: d['counterexamples']['reciprocal'].__setitem__('two_sided_limit_exists', True), 'one-sided distinction')

    def test_normal_and_visual_observation_require_actual_scope(self):
        self.reject_material(lambda d: d['flows'][0].__setitem__('faultInjection', True), 'ordinary operation identity')
        self.reject_material(lambda d: d['image_reviews'][0].__setitem__('actually_viewed', False), 'actual image review')
        self.reject_material(lambda d: d['narrow_semantics_probe']['actual']['panel'].__setitem__('scrollWidth', 278), 'narrow clipping')

    def test_historical_observation_cannot_be_rewritten_with_a_new_fingerprint(self):
        def change(data):
            data['flows'][1]['states'][1]['feedback'] = 'invented explanation'
            data['observation_fingerprint_sha256'] = guard.fingerprint(data, guard.OBSERVATION_KEYS)
        self.reject_material(change, 'original observation changed')

    def test_new_runtime_bytes_need_a_separate_current_review(self):
        original = Path.read_bytes
        target = ROOT / 'math/uni/limit.html'
        with patch.object(Path, 'read_bytes', lambda path: b'changed lesson' if path == target else original(path)):
            with self.assertRaisesRegex(AssertionError, 'new review required'):
                guard.check_calculus_material()
            guard.check_calculus_material(bind_bytes=False)


if __name__ == '__main__':
    unittest.main()
