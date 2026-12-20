import copy
import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_carbon_structure import check,ROOT,REVIEW


class CarbonStructureEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unproven_claims_and_changed_evidence(self):
        original=json.loads((ROOT/REVIEW).read_text())
        for section,key,value in [
          ('scope','student_attainment',True),('scope','physical_experiment_verified',True),
          ('source','pdf_page',28),('verification','focused_browser_passed',0),
          ('resources','chemistry/middle/05-formula.html','wrong')]:
            review=copy.deepcopy(original)
            review[section][key]=value
            with self.subTest(section=section,key=key),self.assertRaises(AssertionError):
                check(review)


if __name__=='__main__':
    unittest.main()
