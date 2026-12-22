import copy
import json
import sys
from pathlib import Path
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_nernst_prediction import ROOT,REVIEW,check
from electrochem_responsive_history import before_responsive_canvas_layout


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

    def test_responsive_history_reverses_only_the_bounded_ui(self):
        current=(ROOT/'chemistry/uni/electrochem.html').read_bytes()
        before=before_responsive_canvas_layout(current)
        self.assertIn(b'grid-template-columns: 1.3fr 1fr; gap: 20px; }',before)
        self.assertIn(b'<div class="tab active" data-mode="learn">',before)
        self.assertNotIn(b'aria-pressed="true"',before)

        with self.assertRaises(AssertionError):
            before_responsive_canvas_layout(current.replace(b'max-width: 100%',b'max-width: 101%',1))
        with self.assertRaises(AssertionError):
            before_responsive_canvas_layout(current.replace(b'aria-pressed="true"',b'aria-pressed="false"',1))


if __name__=='__main__':
    unittest.main()
