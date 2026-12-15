from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_rolling_dynamics import check_dynamics,read,REVIEW
from check_rolling_dynamics_history import previous_dynamics_page


class RollingDynamicsEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_dynamics())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(section='Example 21.5'),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(student_attainment=True),
            lambda r:r['activity'].update(sliding_dynamics_claim=True),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                r=read(REVIEW);change(r);check_dynamics(r)
        with self.assertRaises(AssertionError):previous_dynamics_page(b'plain page')


if __name__=='__main__':
    unittest.main()
