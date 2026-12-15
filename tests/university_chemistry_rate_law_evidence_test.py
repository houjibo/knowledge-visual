from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_university_chemistry_rate_law import check_rate_law, read
from check_university_rate_history import previous_collision_page


class UniversityChemistryRateLawEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_rate_law())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['source'].update(sha256='0' * 64),
            lambda r: r.update(snapshot_sha256='0' * 64),
            lambda r: r.update(previous_page_sha256='0' * 64),
            lambda r: r['activity'].update(orders=[1,1]),
            lambda r: r['activity'].update(experimental_confirmation=True),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_rate_law(review)

    def test_history_markers_required(self):
        for raw in (b'plain page', b'<!-- rate-scripts:start -->' * 2):
            with self.assertRaises(AssertionError):
                previous_collision_page(ROOT, raw)


if __name__ == '__main__':
    unittest.main()
