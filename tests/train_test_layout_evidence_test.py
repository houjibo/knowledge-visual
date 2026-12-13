import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_train_test_layout_evidence import baseline,read_current,check_layout
class LayoutEvidenceTest(unittest.TestCase):
    def bad(self,change):
        b,e=baseline();d=read_current();change(d)
        with self.assertRaises(AssertionError):check_layout(b,e,d)
    def test_current_reviewed_layout(self):b,e=baseline();check_layout(b,e,read_current())
    def test_small_graph_label(self):self.bad(lambda d:d['flows'][0]['observed']['geometry']['texts'][0].update(height=6))
    def test_clipped_graph_label(self):self.bad(lambda d:d['flows'][0]['observed']['geometry']['texts'][0].update(left=-6))
    def test_axis_name_overlap(self):self.bad(lambda d:d['flows'][0]['observed']['geometry'].update(axisNameGap=-4))
    def test_unviewed_image(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_injected_flow(self):self.bad(lambda d:d['flows'][0].update(faultInjection=True))
    def test_restored_threshold_does_not_erase_viewed_warning(self):self.bad(lambda d:d['flows'][0]['observed']['states'][3].update(warningVisible=False))
    def test_initial_test_labels_hidden(self):self.bad(lambda d:d['flows'][0]['observed']['states'][0].update(testNumbers=['3','8','7','11']))
    def test_manual_rule_not_real_training(self):self.bad(lambda d:d['boundaries'].update(real_training_observed=True))
    def test_guide_statuses_not_upgraded(self):self.bad(lambda d:d.update(guide_goal_statuses_unchanged=['verified']*4))
    def test_current_page_matches_observed_bytes(self):self.bad(lambda d:d['loaded_sha256'].update({'ai/high/train-test-generalization.html':'0'*64}))
    def test_parent_record_preserved(self):self.bad(lambda d:d['parent_review'].update(sha256='0'*64))
if __name__=='__main__':unittest.main()
