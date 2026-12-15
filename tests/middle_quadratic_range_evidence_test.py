from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_middle_quadratic_range import check_range,read,REVIEW
from check_quadratic_range_history import previous_page


class QuadraticRangeEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_range())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(printed_page=56),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(student_attainment=True),
            lambda r:r['scenes']['garden'].update(a=1),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                r=read(REVIEW);change(r);check_range(r)
        with self.assertRaises(AssertionError):previous_page(b'plain page')


if __name__=='__main__':
    unittest.main()
