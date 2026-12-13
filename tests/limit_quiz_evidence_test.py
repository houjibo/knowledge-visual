"""Reject evidence claims that turn finite repair into credit or hide regressions."""
import copy
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import check_limit_quiz_evidence as guard


class LimitQuizEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.data = guard.read(guard.MATERIAL)

    def reject(self, change, message):
        data = copy.deepcopy(self.data)
        change(data)
        with self.assertRaisesRegex(AssertionError, message):
            guard.check_current_limit_quiz(data, bind_bytes=False)

    def test_current_material_and_historical_route(self):
        import check_limit_open_neighborhood_evidence as current
        current.check_current_limit_open_neighborhood()
        guard.check_current_limit_quiz(bind_bytes=False)
        import check_university_calculus_scope as prior
        prior.check_current_materials()
        prior.check_calculus_material(bind_bytes=False)

    def test_original_observation_body_is_retained(self):
        original = Path.read_bytes
        target = ROOT / guard.PRIOR
        with patch.object(Path, 'read_bytes', lambda p: b'changed historical body' if p == target else original(p)):
            with self.assertRaisesRegex(AssertionError, 'dated calculus observation body'):
                guard.check_current_limit_quiz(bind_bytes=False)

    def test_source_binding_cannot_be_replaced(self):
        self.reject(lambda d: d['source_scope'].__setitem__('sha256', '0'*64), 'original source/review binding')

    def test_changed_or_missing_runtime_requires_new_review(self):
        import check_limit_open_neighborhood_evidence as current
        original = Path.read_bytes
        for name in (current.PAGE, current.MODEL, 'math/uni/assets/common.js'):
            target = ROOT / name
            with patch.object(Path, 'read_bytes', lambda p: b'changed runtime' if p == target else original(p)):
                with self.assertRaisesRegex(AssertionError, 'new current material review'):
                    current.check_current_limit_open_neighborhood()

    def test_question_answer_and_distinct_threshold_are_fixed(self):
        self.reject(lambda d: d['answer_indices'].__setitem__(0,0), 'finite question contract')
        self.reject(lambda d: d.__setitem__('required_distinct_current_correct',1), 'finite question contract')
        self.reject(lambda d: d['question_ids'].pop(), 'finite question contract')

    def test_repetition_is_not_five_answers(self):
        self.reject(lambda d: d['flows'][0]['states'][1].__setitem__('summary','当前核对正确5/8 首答正确1/1；已首答1/8 首答错误后订正0题'), 'distinct/first/correction')

    def test_first_wrong_cannot_be_rewritten_as_correct(self):
        self.reject(lambda d: d['flows'][0]['states'][3].__setitem__('first','本题首答C（首次答对）'), 'first answer rewritten')

    def test_explanation_cannot_disappear(self):
        self.reject(lambda d: d['flows'][0]['states'][4].__setitem__('feedback',''), 'explanation lost')

    def test_answering_five_does_not_automatically_save(self):
        self.reject(lambda d: d['flows'][0]['states'][5].__setitem__('stored','{"uni:limit":123}'), 'automatic answer wrote')

    def test_success_uses_existing_namespaced_timestamp(self):
        self.reject(lambda d: d['flows'][0]['states'][6].__setitem__('stored','{"limit":true}'), 'namespaced timestamp')

    def test_edited_or_reloaded_answer_is_not_current_credit(self):
        self.reject(lambda d: d['flows'][0]['states'][7].__setitem__('summary',d['flows'][0]['states'][6]['summary']), 'distinct/first/correction')
        self.reject(lambda d: d['flows'][0]['states'][9].__setitem__('summary',d['flows'][0]['states'][6]['summary']), 'distinct/first/correction')

    def test_historical_marker_is_named_separately(self):
        self.reject(lambda d: d['flows'][0]['states'][9].__setitem__('save','本轮已通过'), 'history became current credit')

    def test_local_faults_cannot_be_labeled_normal(self):
        self.reject(lambda d: d['flows'][0].__setitem__('faultInjection',True), 'normal flow includes')
        self.reject(lambda d: d['storage_diagnostic']['report']['flows'][0].__setitem__('normalNative',True), 'diagnostic relabeled')

    def test_pending_cache_does_not_prove_persisted_success(self):
        self.reject(lambda d: d['storage_diagnostic']['report']['flows'][0]['states'][1].__setitem__('save','本机主题标记已记录'), 'pending cache claimed saved')

    def test_retry_keeps_first_answer(self):
        self.reject(lambda d: d['storage_diagnostic']['report']['flows'][0]['states'][2].__setitem__('first','new answer'), 'lost answer or first')

    def test_original_source_statuses_and_semantics_are_not_upgraded(self):
        self.reject(lambda d: d['selected_session_audits'][0].__setitem__('status','verified'), 'own semantics/status')
        self.reject(lambda d: d['course_goal_audits'][0].__setitem__('status','partial'), 'own semantics/status')
        self.reject(lambda d: d['worked_example_audits'][0].__setitem__('pdf_read',True), 'own semantics/status')

    def test_other_known_defects_stay_explicit(self):
        self.reject(lambda d: d['unresolved'].pop(), 'unfixed exploration gaps')

    def test_unviewed_or_missing_image_is_rejected(self):
        self.reject(lambda d: d['image_reviews'][0].__setitem__('actually_viewed',False), 'actual image review')
        self.reject(lambda d: d['storage_diagnostic']['image_reviews'].pop(), 'image scope')

    def test_narrow_controls_must_remain_reachable(self):
        self.reject(lambda d: d['flows'][1]['states'][0]['geometry']['controls'][0].__setitem__('right',370), 'outside viewport')

    def test_recomputed_fingerprint_cannot_invent_observation(self):
        def change(d):
            d['flows'][0]['states'][3]['feedback']='解释：invented'
            d['observation_fingerprint_sha256']=guard.fingerprint(d,guard.OBSERVATION_KEYS)
        self.reject(change,'observations changed even after recomputing')

    def test_package_and_followup_checks_cannot_be_skipped(self):
        self.reject(lambda d: d['validation']['package_normal']['stats'].__setitem__('skipped',1), 'executed test scope')
        self.reject(lambda d: d['validation']['directory_followup_stats'].__setitem__('expected',0), 'executed test scope')

    def test_finite_repair_is_not_curriculum_or_learner_attainment(self):
        self.reject(lambda d: d['boundaries'].__setitem__('source_status_upgrade',True), 'coverage/attainment')
        self.reject(lambda d: d['boundaries'].__setitem__('real_learner_attainment',True), 'coverage/attainment')


if __name__ == '__main__':
    unittest.main()
