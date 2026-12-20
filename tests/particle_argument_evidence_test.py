import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_particle_argument import ROOT, REVIEW, check


class ParticleArgumentEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_rejects_unsupported_claims(self):
        data = json.loads((ROOT / REVIEW).read_text())
        for key in ('written_reason_scored', 'student_attainment'):
            changed = copy.deepcopy(data)
            changed['scope'][key] = True
            with self.assertRaises(AssertionError):
                check(changed)


if __name__ == '__main__':
    unittest.main()
