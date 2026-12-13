from pathlib import Path
import sys,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_equation_integrity_evidence import MATERIAL,read,check_equation_integrity_material

class EquationIntegrityEvidenceTest(unittest.TestCase):
    def bad(self,change):
        data=read(MATERIAL);change(data)
        with self.assertRaises(AssertionError):check_equation_integrity_material(data,bind_bytes=False)
    def test_dated_material(self):check_equation_integrity_material(bind_bytes=False)
    def test_old_defect_body_not_rewritten(self):self.bad(lambda d:d['prior_review'].update(sha256='0'*64))
    def test_fraction_does_not_earn_credit(self):self.bad(lambda d:d['flows'][0]['states'][0].update(score='1/8'))
    def test_reducible_not_unbalanced(self):self.bad(lambda d:d['flows'][0]['states'][1].update(feedback='原子数尚不相等'))
    def test_repeat_not_three_distinct(self):self.bad(lambda d:d['flows'][0]['states'][3].update(score='3/8'))
    def test_two_valid_problems_not_saved(self):self.bad(lambda d:d['flows'][0]['states'][4].update(stored='{"06-equation":1}'))
    def test_saved_topic_timestamp_not_boolean(self):self.bad(lambda d:d['flows'][0]['states'][5].update(stored='{"06-equation":true}'))
    def test_reload_history_not_session_credit(self):self.bad(lambda d:d['flows'][0]['states'][-1].update(score='3/8'))
    def test_navigation_not_fixed_overlay(self):self.bad(lambda d:d['flows'][0]['states'][0]['geometry'].update(navPosition='fixed'))
    def test_diagnostic_not_normal_public_flow(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0].update(normalNative=True))
    def test_failed_write_not_reported_saved(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0]['states'][0].update(completion='已保存到本机'))
    def test_retry_target_size(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0]['states'][0].update(retryHeight=30))
    def test_source_statuses_not_upgraded(self):self.bad(lambda d:d['source_statuses_unchanged']['academic'].__setitem__(1,'verified'))
    def test_worked_calculation_not_repaired_by_coefficient_fix(self):self.bad(lambda d:d['boundaries'].update(automatic_calculation_labels_repaired=True))
    def test_first_attempt_history_not_inferred(self):self.bad(lambda d:d['finite_rules'].update(first_attempt_history_implemented=True))
    def test_unviewed_image(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_normal_package_skip_not_pass(self):self.bad(lambda d:d['validation']['package_normal']['stats'].update(skipped=1))
    def test_full_check_not_inferred(self):self.bad(lambda d:d['validation'].update(default_full_executed_this_slice=True))

if __name__=='__main__':unittest.main()
