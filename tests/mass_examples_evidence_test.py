from pathlib import Path
import sys,unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_mass_examples_evidence import MATERIAL,SOURCE,read,check_current_mass_examples,check_sources

class MassExamplesEvidenceTest(unittest.TestCase):
    def bad(self,change):
        d=read(MATERIAL);change(d)
        with self.assertRaises(AssertionError):check_current_mass_examples(d,bind_bytes=False)
    def test_current_material(self):check_current_mass_examples()
    def test_dated_body_not_rewritten(self):self.bad(lambda d:d['prior_review'].update(sha256='0'*64))
    def test_relative_mass_not_weight(self):self.bad(lambda d:d['tables'][0]['relative_masses'].__setitem__(0,4))
    def test_calculated_not_answer_score(self):self.bad(lambda d:d['finite_rules'].update(automatic_display_count_is_answer_score=True))
    def test_calculated_not_topic_credit(self):self.bad(lambda d:d['flows'][0]['states'][1].update(balance='1/8'))
    def test_nonzero_not_rounded_to_zero(self):self.bad(lambda d:d['flows'][0]['states'][6].update(steps='页面自动求解 0.00 g'))
    def test_overflow_does_not_increment(self):self.bad(lambda d:d['flows'][0]['states'][7].update(count='本次已展示7次演算。这是页面自动计算，不是独立答题成绩。'))
    def test_edit_clears_previous_answer(self):self.bad(lambda d:d['flows'][0]['states'][9].update(steps='18.00 g'))
    def test_reset_clears_count(self):self.bad(lambda d:d['flows'][0]['states'][10].update(count='本次已展示7次演算。这是页面自动计算，不是独立答题成绩。'))
    def test_reverse_question_matches_pair(self):self.bad(lambda d:d['flows'][0]['states'][8].update(question='已知H₂的质量，求H₂O的质量。'))
    def test_preserve_coefficient_history(self):self.bad(lambda d:d['flows'][0]['states'][12].update(stored=None))
    def test_history_not_session_credit(self):self.bad(lambda d:d['flows'][0]['states'][13].update(balance='3/8'))
    def test_reaction_condition_not_omitted(self):self.bad(lambda d:d['flows'][0]['states'][5].update(condition='锌与硫酸反应'))
    def test_table_no_horizontal_overflow(self):self.bad(lambda d:d['flows'][0]['states'][0]['geometry'].update(tableScroll=1300))
    def test_local_before_probe_not_clean_or_public_claim(self):self.bad(lambda d:d['before_probe'].update(checkout_has_untracked_openspec_scaffold=False))
    def test_prior_zero_defect_retained(self):self.bad(lambda d:d['before_probe']['flows'][0]['cases'][1].update(steps='9.00e-6 g'))
    def test_source_status_not_upgraded(self):self.bad(lambda d:d['source_statuses_unchanged']['content'].__setitem__(0,'verified'))
    def test_unviewed_image_not_accepted(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_normal_package_skip_not_pass(self):self.bad(lambda d:d['validation']['final_package_normal']['stats'].update(skipped=1))
    def test_no_independent_answer_practice_claim(self):self.bad(lambda d:d['boundaries'].update(independent_answer_practice_added=True))
    def test_no_new_full_claim(self):self.bad(lambda d:d['validation'].update(default_full_executed_this_slice=True))
    def test_rsc_excerpt_not_full_page(self):
        d=read(SOURCE);d['sources'][1]['body_available']=True
        with self.assertRaises(AssertionError):check_sources(d)
    def test_forbidden_html_not_cached_claim(self):
        d=read(SOURCE);d['sources'][3]['http_status']=200
        with self.assertRaises(AssertionError):check_sources(d)

if __name__=='__main__':unittest.main()
