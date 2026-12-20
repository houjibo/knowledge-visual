import copy
import json
import sys
from pathlib import Path
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_library_agent import ROOT,REVIEW,check


class LibraryAgentEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unwarranted_claims(self):
        original=json.loads((ROOT/REVIEW).read_text())
        for key in ('real_catalog','model_training','student_attainment','complete_guide_coverage'):
            changed=copy.deepcopy(original)
            changed['scope'][key]=True
            with self.assertRaises(AssertionError):
                check(changed)


if __name__=='__main__':
    unittest.main()
