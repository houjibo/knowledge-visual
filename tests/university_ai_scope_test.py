from pathlib import Path
import sys,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_ai_scope import SOURCE,MATERIAL,read,check_source,check_material

class UniversityAiScopeTest(unittest.TestCase):
    def bad(self,change,source=False):
        d=read(SOURCE if source else MATERIAL);change(d)
        with self.assertRaises(AssertionError):check_source(d)if source else check_material(d,bind_bytes=False)
    def test_dated_records(self):check_source();check_material(bind_bytes=False)
    def test_gamma_not_formal_source(self):self.bad(lambda d:d['web_scope'].update(draft_is_selected_source=True),True)
    def test_full_pdf_not_full_read(self):self.bad(lambda d:d['reading_scope'].update(full_ai_area_read=True),True)
    def test_unviewed_page_not_source_review(self):self.bad(lambda d:d['viewed_pages'][0].update(actually_viewed=False),True)
    def test_shared_hours_not_coverage_denominator(self):self.bad(lambda d:d['core_hours'].update(hours_are_coverage_denominator=True),True)
    def test_other_children_not_claimed_indexed(self):self.bad(lambda d:d['reading_scope'].update(other_topic_children_indexed=True),True)
    def test_cs_core_tier_preserved(self):self.bad(lambda d:d['machine_learning']['topics'][8].update(tier='KA Core'),True)
    def test_cross_page_topic19_preserved(self):self.bad(lambda d:d['machine_learning']['topics'][18].update(pdf_pages=[10]),True)
    def test_child_meaning_not_shortened_to_forward_only(self):self.bad(lambda d:d['machine_learning']['topics'][7]['children'][0].update(summary_zh='单神经元前向计算'),True)
    def test_no_source_credit(self):self.bad(lambda d:d['machine_learning']['topics'][7].update(coverage_status='partial'),True)
    def test_illustrative_results_not_core_requirements(self):self.bad(lambda d:d['machine_learning'].update(outcomes_are_illustrative=False),True)
    def test_no_inferred_skill_from_verb(self):self.bad(lambda d:d['machine_learning']['illustrative_outcomes'][0].update(source_skill_level='Apply'),True)
    def test_no_whole_area_mapping(self):self.bad(lambda d:d['boundaries'].update(whole_ai_area_mapped=True))
    def test_page_unmapped_not_site_absence(self):self.bad(lambda d:d.update(scope='whole website AI missing'))
    def test_forward_not_training(self):self.bad(lambda d:d['observed_contract'].update(training_process_observed=True))
    def test_weights_not_learned_representation(self):self.bad(lambda d:d['observed_contract'].update(learned_representations_observed=True))
    def test_single_click_not_independent_answer(self):self.bad(lambda d:d['observed_contract'].update(independent_answer_observed=True))
    def test_source_outcome8_not_forward_credit(self):self.bad(lambda d:d['illustrative_outcomes'][7].update(status='partial',direct_material='前向计算器'))
    def test_generative_network_not_simple_sigmoid(self):self.bad(lambda d:d['neural_subitems'][1].update(status='partial'))
    def test_parent8_not_verified_from_subitem(self):self.bad(lambda d:d['content_mapping'][7].update(status='verified'))
    def test_edit_clears_result(self):self.bad(lambda d:d['flows'][0]['states'][3].update(z='0.80'))
    def test_saved_theme_not_learner_attainment(self):self.bad(lambda d:d['observed_contract'].update(learner_attainment_inferred_from_storage=True))
    def test_history_does_not_fill_current_output(self):self.bad(lambda d:d['flows'][0]['states'][-1].update(activation='0.6900'))
    def test_no_overflow_not_readability(self):self.bad(lambda d:d['known_limitations'].update(root_no_overflow_proves_all_text_readable=True))
    def test_small_svg_limit_not_erased(self):self.bad(lambda d:d['known_limitations'].update(svg_text_small_320=False))
    def test_image_actually_viewed(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_package_skip_not_pass(self):self.bad(lambda d:d['validation']['package_normal']['stats'].update(skipped=1))
    def test_no_full_candidate_claim(self):self.bad(lambda d:d['validation'].update(default_full_executed_this_slice=True))

if __name__=='__main__':unittest.main()
