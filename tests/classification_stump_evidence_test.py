import copy
import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_classification_stump import check,ROOT,REVIEW


class ClassificationStumpEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unproven_claims(self):
        original=json.loads((ROOT/REVIEW).read_text())
        for section,key,value in [('scope','student_attainment',True),('scope','independent_agent_verified',True),
                                   ('source','paragraph','AI25-HIGH-VALUES'),('activity','selected','brightness'),
                                   ('resources','ai/high/classifier-lab.html','wrong')]:
            review=copy.deepcopy(original)
            review[section][key]=value
            with self.subTest(section=section,key=key),self.assertRaises(AssertionError):
                check(review)


if __name__=='__main__':
    unittest.main()
