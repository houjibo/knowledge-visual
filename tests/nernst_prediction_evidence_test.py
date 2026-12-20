import copy
import json
import sys
from pathlib import Path
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_nernst_prediction import ROOT,REVIEW,check


class NernstPredictionEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unverified_claims(self):
        original=json.loads((ROOT/REVIEW).read_text())
        for key in ('full_course_reviewed','measured_cell','student_attainment'):
            changed=copy.deepcopy(original)
            changed['scope'][key]=True
            with self.assertRaises(AssertionError):
                check(changed)


if __name__=='__main__':
    unittest.main()
