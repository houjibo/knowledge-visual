import copy
import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_contact_force import check,ROOT,REVIEW


class ContactForceEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unproven_claims(self):
        original=json.loads((ROOT/REVIEW).read_text())
        for section,key,value in [('scope','student_attainment',True),('scope','motion_integration',True),
          ('source','file_pages',[1]),('activity','mu_static',.3),('resources','physics/uni/mechanics.html','wrong')]:
            review=copy.deepcopy(original);review[section][key]=value
            with self.subTest(section=section,key=key),self.assertRaises(AssertionError):
                check(review)


if __name__=='__main__':
    unittest.main()
