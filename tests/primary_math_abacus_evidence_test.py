import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_math_abacus_evidence import read_review,check_abacus_materials

class AbacusEvidenceTest(unittest.TestCase):
    def reject(self, change):
        data=read_review(); change(data)
        with self.assertRaises(AssertionError): check_abacus_materials(data)
    def test_current_review(self): check_abacus_materials(read_review())
    def test_unviewed_image(self): self.reject(lambda d:d['image_reviews'][0].update(actually_viewed=False))
    def test_manual_number_does_not_get_target_credit(self): self.reject(lambda d:d['flows'][0]['observed']['states'][1].update(score='10'))
    def test_target_cannot_be_rewritten_to_manual_number(self): self.reject(lambda d:d['flows'][0]['observed']['states'][2].update(target='10000'))
    def test_injected_flow_not_normal(self): self.reject(lambda d:d['flows'][0].update(faultInjection=True))
    def test_layout_does_not_upgrade_attainment(self): self.reject(lambda d:d['boundaries'].update(national_attainment_claim=True))

if __name__=='__main__': unittest.main()
