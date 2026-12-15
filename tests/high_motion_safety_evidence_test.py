from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_high_motion_safety import check_safety,read,REVIEW
from check_motion_safety_history import previous_motion_page


class MotionSafetyEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_safety())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(printed_page=14),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(interest_observed=True),
            lambda r:r['activity'].update(physical_safety_verified=True),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
            lambda r:r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW);change(review);check_safety(review)

    def test_history_markers_required(self):
        for raw in (b'plain page',b'<!-- motion-safety:style:start -->'*2):
            with self.assertRaises(AssertionError):
                previous_motion_page(raw)


if __name__=='__main__':
    unittest.main()
