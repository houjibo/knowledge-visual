from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_data_safety import check_safety, read
from check_primary_safety_history import previous_sharing_page


class PrimaryDataSafetyEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_safety())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['sources']['autonomy'].update(role='law'),
            lambda r: r['sources']['PIPL'].update(sha256='0' * 64),
            lambda r: r.update(previous_page_sha256='0' * 64),
            lambda r: r['source_locator'].update(content_order=6),
            lambda r: r['activity'].update(real_personal_data=True),
            lambda r: r['activity'].update(conclusion='absolute'),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r['publication'].update(successful_jobs=6),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_safety(review)

    def test_history_markers_required(self):
        for raw in (b'plain page', b'<!-- data-safety-activity:start -->' * 2):
            with self.assertRaises(AssertionError):
                previous_sharing_page(raw)


if __name__ == '__main__':
    unittest.main()
