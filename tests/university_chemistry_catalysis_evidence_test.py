from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_university_chemistry_catalysis import check_catalysis, read


class UniversityChemistryCatalysisEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_catalysis())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['sources']['MIT-5.60-L34'].update(file_pages=[3, 4]),
            lambda r: r['sources']['OpenStax-9.5'].update(sha256='0' * 64),
            lambda r: r.update(prior_scope_sha256='0' * 64),
            lambda r: r['activity'].update(catalyzed_reverse=50),
            lambda r: r['activity'].update(real_rate_multiplier=10),
            lambda r: r['activity'].update(ideal_gas_motion=False),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r['publication'].update(successful_jobs=6),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_catalysis(review)


if __name__ == '__main__':
    unittest.main()
