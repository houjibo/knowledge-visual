from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_data_check_evidence import check_data_check, read
from check_primary_encoding_history import previous_encoding_page


class PrimaryDataCheckEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_data_check())

    def test_claims_and_resources(self):
        for change in (
            lambda r: r.update(source_record_sha256='0' * 64),
            lambda r: r.update(previous_page_sha256='0' * 64),
            lambda r: r['source_locator'].update(content_order=5),
            lambda r: r['activity'].update(identity_verified=True),
            lambda r: r['activity'].update(progress_scope='permanent'),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r['publication'].update(successful_jobs=6),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_data_check(review)

    def test_missing_or_duplicate_history_markers_fail(self):
        for raw in [b'plain page', b'<!-- data-check-activity:start -->' * 2]:
            with self.assertRaises(AssertionError):
                previous_encoding_page(raw)


if __name__ == '__main__':
    unittest.main()
