import sys,unittest,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_classifier_prediction_evidence import ROOT,PARENT,read_update,check_update
class PredictionEvidenceTest(unittest.TestCase):
    def base(self):return json.loads((ROOT/PARENT).read_text())
    def bad(self,change):
        data=read_update();change(data)
        with self.assertRaises(AssertionError):check_update(self.base(),data,bind_bytes=False)
    def test_dated_reviewed_update(self):check_update(self.base(),read_update(),bind_bytes=False)
    def test_given_threshold_not_replaced_by_another_with_same_class(self):self.bad(lambda d:d['given_points'][2].update(threshold=10))
    def test_automatic_evaluation_does_not_save_practice(self):self.bad(lambda d:d['flows'][0]['observed']['states'][0].update(stored='{"classifier-lab":true}'))
    def test_first_decimal_wrong_not_rewritten_to_current_correct(self):self.bad(lambda d:d['flows'][0]['observed']['states'][3].update(firstAnswer='本题首次完整答案：和9.0，正确。'))
    def test_edited_round_does_not_reuse_saved_banner(self):self.bad(lambda d:d['flows'][0]['observed']['states'][7].update(globalStatus='本机已记录本轮给定点练习完成。'))
    def test_unviewed_image(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_injected_flow_not_normal(self):self.bad(lambda d:d['flows'][0].update(faultInjection=True))
    def test_rules_not_real_model_training(self):self.bad(lambda d:d['boundaries'].update(real_training_observed=True))
    def test_guide_goal_status_not_upgraded(self):self.bad(lambda d:d.update(guide_goal_statuses_unchanged=['verified']*4))
    def test_dated_loaded_resource_must_match_flow(self):self.bad(lambda d:d['loaded_sha256'].update({'ai/high/assets/classifier-lab.js':'0'*64}))
    def test_preserved_baseline_identity(self):self.bad(lambda d:d['parent_review'].update(sha256='0'*64))
if __name__=='__main__':unittest.main()
