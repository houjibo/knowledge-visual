from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_information_encoding import check_encoding, read


class PrimaryInformationEncodingEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_encoding())

    def test_rejects_changed_provenance_or_scope(self):
        for change in (
            lambda r: r['source']['attachment'].update(sha256='0' * 64),
            lambda r: r['source'].update(national_issuer_byte_identity_verified=True),
            lambda r: r['content'].pop(),
            lambda r: r['content'][4].update(activity_status='partial'),
            lambda r: r['interdisciplinary'][0].update(activity_status='partial'),
            lambda r: r['scope'].update(whole_primary_curriculum_reviewed=True),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r['publication'].update(successful_jobs=0),
            lambda r: r.update(coverage_percentage=100),
            lambda r: r.update(student_attainment=True),
            lambda r: r['images'][0].update(sha256='0' * 64),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_encoding(review)


if __name__ == '__main__':
    unittest.main()
