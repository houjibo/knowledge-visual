import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_science_life_source import read,check_life_source
class LifeSourceTest(unittest.TestCase):
    def test_current_source(self):check_life_source(read())
    def reject(self,change):
        data=read();change(data)
        with self.assertRaises(AssertionError):check_life_source(data)
    def test_omitted_content_rejected(self):self.reject(lambda d:d['content_requirements'].pop(1))
    def test_numbering_cannot_restart_in_each_learning_content(self):self.reject(lambda d:d['content_requirements'][1].update(source_ordinal=1))
    def test_other_grade_not_merged(self):self.reject(lambda d:d.update(grade_band='3–4'))
    def test_source_cannot_credit_internal_organ_page(self):self.reject(lambda d:d['content_requirements'][3].update(material_status='partial'))
    def test_multiple_senses_not_replaced_by_screen_clicks(self):self.reject(lambda d:d['academic_requirements'][2].update(semantic_actions=['screen-clicks']))
    def test_reproduction_not_whole_official_current_pdf(self):self.reject(lambda d:d['source_access'].update(whole_official_current_pdf_obtained=True))
    def test_clicks_do_not_prove_interest(self):self.reject(lambda d:d['boundaries'].update(inquiry_interest_inferred_from_clicks=True))
    def test_academic_paragraphs_not_official_numbers(self):self.reject(lambda d:d['academic_requirements'][0].update(source_has_paragraph_number=True))
if __name__=='__main__':unittest.main()
