import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_high_ai_resource import ROOT, REVIEW, check


class AiResourceEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unverified_claims(self):
        original = json.loads((ROOT / REVIEW).read_text())
        for key in ('real_cloud_benchmark', 'student_attainment'):
            changed = copy.deepcopy(original)
            changed['scope'][key] = True
            with self.assertRaises(AssertionError):
                check(changed)


if __name__ == '__main__':
    unittest.main()
