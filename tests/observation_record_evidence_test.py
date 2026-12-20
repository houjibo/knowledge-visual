import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_observation_record import ROOT, REVIEW, check


class ObservationRecordEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unverified_claims(self):
        data = json.loads((ROOT / REVIEW).read_text())
        for key in ('physical_observation_verified', 'expression_scored', 'student_attainment', 'persisted'):
            changed = copy.deepcopy(data)
            changed['scope'][key] = True
            with self.assertRaises(AssertionError):
                check(changed)


if __name__ == '__main__':
    unittest.main()
