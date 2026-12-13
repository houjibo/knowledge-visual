import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_high_ai_guide_evidence import read,SOURCE,CURRENT_REVIEW,check_material,check_source
class HighGuideTest(unittest.TestCase):
    def bad(self,change):
        d=read(CURRENT_REVIEW);change(d)
        with self.assertRaises(AssertionError):check_material(d,read(SOURCE),bind_bytes=False)
    def test_dated_finite_material(self):check_material(read(CURRENT_REVIEW),read(SOURCE),bind_bytes=False)
    def test_source_index_does_not_assign_material_credit(self):
        d=read(SOURCE);d['goals'][0]['material_status']='verified'
        with self.assertRaises(AssertionError):check_source(d)
    def test_manual_threshold_not_actual_training(self):self.bad(lambda d:d['boundaries'].update(real_training_observed=True))
    def test_script_not_actual_generation(self):self.bad(lambda d:d['boundaries'].update(real_generation_observed=True))
    def test_privacy_not_complex_ethics_or_sovereignty(self):self.bad(lambda d:d['goals'][3].update(status='partial',same_stage_support=['computer/high/genai-responsible-use.html']))
    def test_computing_support_not_fourth_ai_topic(self):self.bad(lambda d:d['goals'][0].update(direct=['computer/high/genai-responsible-use.html']))
    def test_unviewed_image(self):self.bad(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_no_attainment_percentage(self):self.bad(lambda d:d['boundaries'].update(attainment_percentage=75))
if __name__=='__main__':unittest.main()
