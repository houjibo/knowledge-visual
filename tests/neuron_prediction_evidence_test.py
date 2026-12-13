from pathlib import Path
import sys,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_neuron_prediction_evidence import MATERIAL,READING,read,check_current_neuron_prediction,check_reading

class NeuronPredictionEvidenceTest(unittest.TestCase):
    def bad(self,change):
        d=read(MATERIAL);change(d)
        with self.assertRaises(AssertionError):check_current_neuron_prediction(d,bind_bytes=False)
    def test_current_material(self):check_current_neuron_prediction()
    def test_old_diagram_body_retained(self):self.bad(lambda d:d['prior_review'].update(sha256='0'*64))
    def test_auto_calculator_not_topic_credit(self):self.bad(lambda d:d['flows'][0]['states'][1].update(stored='{"neuron-forward-pass":true}'))
    def test_invalid_not_first_answer(self):self.bad(lambda d:d['flows'][0]['states'][2].update(first='本题第一次完整提交：z=1e0'))
    def test_correction_not_original_first(self):self.bad(lambda d:d['flows'][0]['states'][4].update(first='本题第一次完整提交：z=0.70'))
    def test_repeat_not_three_distinct(self):self.bad(lambda d:d['flows'][0]['states'][5].update(summary='当前核对正确3/3；首答正确0/3；未看演算且首答正确0/3；首答已看演算1题'))
    def test_clear_does_not_erase_first(self):self.bad(lambda d:d['flows'][0]['states'][6].update(first='本题还没有完整首答'))
    def test_two_questions_not_saved(self):self.bad(lambda d:d['flows'][0]['states'][8].update(stored='{"neuron-forward-pass":true}'))
    def test_three_require_explicit_confirmation(self):self.bad(lambda d:d['flows'][0]['states'][9].update(stored='{"neuron-forward-pass":true}'))
    def test_zero_input_weight_change_is_same(self):self.bad(lambda d:d['question_contract'][2].update(effect='inc'))
    def test_edit_clears_current_check(self):self.bad(lambda d:d['flows'][0]['states'][11].update(finishDisabled=False))
    def test_refresh_not_current_credit(self):self.bad(lambda d:d['flows'][0]['states'][14].update(summary=d['flows'][0]['states'][10]['summary']))
    def test_assistance_not_erased(self):self.bad(lambda d:d['flows'][0]['states'][3].update(first='本题第一次完整提交：z=0.6；提交前未看自动演算'))
    def test_fault_injection_not_normal_public(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0].update(normalNative=True))
    def test_failed_write_not_reported_saved(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0]['states'][0].update(save='本机主题标记已记录'))
    def test_retry_preserves_first_answer(self):self.bad(lambda d:d['storage_diagnostic']['report']['flows'][0]['states'][1].update(first='changed'))
    def test_raw_answers_not_persisted_claim(self):self.bad(lambda d:d['finite_rules'].update(answers_and_first_persisted=True))
    def test_source_outcome8_not_training_credit(self):self.bad(lambda d:d['source_statuses_unchanged']['illustrative_outcomes'].__setitem__(7,'partial'))
    def test_no_learned_representation_claim(self):self.bad(lambda d:d['boundaries'].update(learned_representations_implemented=True))
    def test_readiness_wait_required(self):self.bad(lambda d:d['finite_rules'].update(readiness_controls_wait_for_model=False))
    def test_target_size_not_only_page_width(self):self.bad(lambda d:d['flows'][1]['states'][0]['geometry']['targets'][0].update(height=20))
    def test_unviewed_image_not_accepted(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_normal_package_skip_not_pass(self):self.bad(lambda d:d['validation']['package_normal']['stats'].update(skipped=1))
    def test_diagnostics_not_public_normal_count(self):self.bad(lambda d:d['validation']['new_browser_results'][0].update(title='神经元预测本地诊断：fake'))
    def test_no_new_full_default_claim(self):self.bad(lambda d:d['validation'].update(default_full_executed_this_slice=True))
    def test_web_render_not_cached_html(self):
        d=read(READING);d['sources'][0]['cached_html_available']=True
        with self.assertRaises(AssertionError):check_reading(d)

if __name__=='__main__':unittest.main()
