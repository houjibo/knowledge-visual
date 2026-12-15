from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_university_chemistry_equilibrium_evidence import check_equilibrium, read


class UniversityChemistryEquilibriumEvidenceTest(unittest.TestCase):
    def test_current_evidence(self):
        self.assertTrue(check_equilibrium())

    def test_provenance_and_scope(self):
        for change in (
            lambda d: d['publication'].update(successful_jobs=0),
            lambda d: d['sources']['5.60'].update(sha256='0' * 64),
            lambda d: d['sources']['5.60'].update(url='https://ocw.mit.edu/'),
            lambda d: d['candidates'][0].update(review_status='verified'),
            lambda d: d['candidates'].pop(),
            lambda d: d.update(course_coverage_percentage=100),
            lambda d: d.update(student_attainment=True),
            lambda d: d['activity'].update(progress_awarded=True),
            lambda d: d['activity'].update(fixed_entropy=0),
            lambda d: d['images'][0].update(sha256='0' * 64),
            lambda d: d['resources'].update({next(iter(d['resources'])): '0' * 64}),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_equilibrium(review)


if __name__ == '__main__':
    unittest.main()
