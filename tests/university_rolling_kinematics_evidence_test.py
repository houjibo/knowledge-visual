from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_rolling_kinematics import check_rolling,read,REVIEW
from check_rolling_kinematics_history import previous_rigid_page


class RollingEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_rolling())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(reviewed_file_pages=[4,5]),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(status='verified'),
            lambda r:r['activity'].update(contact_velocity='V+Rω'),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
            lambda r:r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW); change(review); check_rolling(review)

    def test_history_markers_required(self):
        for raw in (b'plain page',b'<!-- rolling-kinematics:style:start -->'*2):
            with self.assertRaises(AssertionError):
                previous_rigid_page(raw)


if __name__=='__main__':
    unittest.main()
