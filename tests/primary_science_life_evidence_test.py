import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_science_life_evidence import read,CURRENT_REVIEW,PREFIX,check_material,check_mapping,check_primary_life_evidence
from check_primary_science_life_source import read as source_read
class LifeEvidenceTest(unittest.TestCase):
    def test_current_material_and_source(self):check_primary_life_evidence()
    def bad_mapping(self,dimension,index,**patch):
        c=read(PREFIX+'.json');a=read(PREFIX+'-academic.json');(c if dimension=='content' else a)['requirements'][index].update(**patch)
        with self.assertRaises(AssertionError):check_mapping(source_read(),c,a,read(CURRENT_REVIEW))
    def bad_material(self,change):
        d=read(CURRENT_REVIEW);change(d)
        with self.assertRaises(AssertionError):check_material(d)
    def test_internal_systems_do_not_credit_sense_organs(self):self.bad_mapping('content',3,status='partial',evidence=['science/human-body.html'])
    def test_screen_observation_not_multiple_senses(self):self.bad_mapping('academic',2,status='partial',evidence=['science/living-things.html'])
    def test_clicks_not_inquiry_interest(self):self.bad_mapping('academic',3,status='partial',evidence=['science/living-things.html'])
    def test_two_examples_not_all_animals(self):self.bad_material(lambda d:d['model_validation'].update(comparison_scope='all-animals'))
    def test_first_wrong_score_not_rewritten(self):self.bad_material(lambda d:next(x for x in d['flows'][0]['observed']['states'] if x['label']=='comparison-checked').update(first='首次核对正确 4/4'))
    def test_unviewed_image_cannot_be_passed(self):self.bad_material(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_injected_flow_not_normal_native(self):self.bad_material(lambda d:d['flows'][0].update(faultInjection=True))
    def test_coverage_completion_cannot_be_asserted(self):
        c=read(PREFIX+'.json');c['boundaries']['complete_coverage']=True
        with self.assertRaises(AssertionError):check_mapping(source_read(),c,read(PREFIX+'-academic.json'),read(CURRENT_REVIEW))
    def test_partial_paragraph_cannot_credit_its_sense_organ_diagnostic(self):
        a=read(PREFIX+'-academic.json');a['requirements'][0]['diagnostic_checks'][2].update(status='partial',evidence=['science/living-things.html'])
        with self.assertRaises(AssertionError):check_mapping(source_read(),read(PREFIX+'.json'),a,read(CURRENT_REVIEW))
    def test_academic_paragraphs_not_additive_content_denominator(self):
        a=read(PREFIX+'-academic.json');a['non_additive_with']='other-source'
        with self.assertRaises(AssertionError):check_mapping(source_read(),read(PREFIX+'.json'),a,read(CURRENT_REVIEW))
if __name__=='__main__':unittest.main()
