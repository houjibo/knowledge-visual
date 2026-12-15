from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_middle_linear_coefficients import check_coefficients, read, REVIEW
from check_linear_coefficients_history import previous_linear_page


class LinearCoefficientsEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_coefficients())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['source'].update(printed_pages=[57,58]),
            lambda r: r.update(previous_page_sha256='0'*64),
            lambda r: r['mapping'].update(status='verified'),
            lambda r: r['activity']['tank'].update(k=2),
            lambda r: r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW)
                change(review)
                check_coefficients(review)

    def test_history_markers_required(self):
        for raw in (b'plain page', b'<!-- linear-lab:scripts:start -->'*2):
            with self.assertRaises(AssertionError):
                previous_linear_page(raw)


if __name__ == '__main__':
    unittest.main()
