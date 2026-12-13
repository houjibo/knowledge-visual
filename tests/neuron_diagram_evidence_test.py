from pathlib import Path
import sys,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_neuron_diagram_evidence import MATERIAL,read,check_neuron_diagram_material

class NeuronDiagramEvidenceTest(unittest.TestCase):
    def bad(self,change):
        d=read(MATERIAL);change(d)
        with self.assertRaises(AssertionError):check_neuron_diagram_material(d,bind_bytes=False)
    def test_dated_material(self):check_neuron_diagram_material(bind_bytes=False)
    def test_old_small_text_evidence_retained(self):self.bad(lambda d:d['prior_review'].update(sha256='0'*64))
    def test_page_change_is_explicit(self):self.bad(lambda d:d['changed_prior_materials'].clear())
    def test_shared_style_not_changed(self):self.bad(lambda d:d['loaded_sha256'].update({'assets/css/subject-learning.css':'0'*64}))
    def test_no_source_status_upgrade(self):self.bad(lambda d:d['source_statuses_unchanged']['content'].__setitem__(7,'verified'))
    def test_no_training_outcome_credit(self):self.bad(lambda d:d['source_statuses_unchanged']['illustrative_outcomes'].__setitem__(7,'partial'))
    def test_original_ranges_preserved(self):self.bad(lambda d:d['parameter_ranges']['bias-b'].update(min='0'))
    def test_original_arithmetic_and_save_preserved(self):self.bad(lambda d:d.update(unchanged_calculate_and_save_handler_sha256='0'*64))
    def test_visible_bias_follows_parameter(self):self.bad(lambda d:d['flows'][0]['states'][4]['diagram'].update(b='b=0.2'))
    def test_graph_result_matches_metric(self):self.bad(lambda d:d['flows'][0]['states'][1]['diagram'].update(y='y=0.5000'))
    def test_edit_clears_graph_value(self):self.bad(lambda d:d['flows'][0]['states'][3]['diagram'].update(z='z=0.80'))
    def test_reset_clears_graph_value(self):self.bad(lambda d:d['flows'][0]['states'][7]['diagram'].update(y='y=0.6900'))
    def test_description_matches_state(self):self.bad(lambda d:d['flows'][0]['states'][1].update(description='当前结果尚未计算'))
    def test_narrow_font_not_previous_small_text(self):self.bad(lambda d:d['flows'][1]['states'][0]['geometry'].update(svgTextMinCssPx=5.472))
    def test_history_preserved(self):self.bad(lambda d:d['flows'][0]['states'][-1].update(stored=None))
    def test_no_new_independent_prediction(self):self.bad(lambda d:d['finite_rules'].update(independent_prediction_implemented=True))
    def test_no_new_training(self):self.bad(lambda d:d['finite_rules'].update(training_implemented=True))
    def test_no_new_topic_completion_condition(self):self.bad(lambda d:d['finite_rules'].update(existing_topic_condition_changed=True))
    def test_image_actually_viewed(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_no_full_default_claim(self):self.bad(lambda d:d['validation'].update(default_full_executed_this_slice=True))
    def test_package_skip_not_pass(self):self.bad(lambda d:d['validation']['package_normal']['stats'].update(skipped=1))
    def test_no_global_readability_claim(self):self.bad(lambda d:d['boundaries'].update(all_site_text_readability_proven=True))
    def test_cache_reuse_requires_verified_matching_bytes(self):self.bad(lambda d:d['validation']['packaged_native']['flows'][1]['cacheRevalidations'].append(dict(path='assets/css/subject-learning.css',status=304,prior_verified_status=200,reused_sha256='0'*64)))
    def test_review_reuse_method_not_claimed_direct_fresh_view(self):self.bad(lambda d:d['image_reviews'][0].update(review_method='direct current image inspection'))

if __name__=='__main__':unittest.main()
