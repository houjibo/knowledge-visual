import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_ai_turing import check, read, REVIEW


class TuringEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_reject_changed_claims(self):
        for change in (
            lambda r:r['source'].update(reviewed_pdf_pages=[5]),
            lambda r:r['mapping'].update(student_attainment=True),
            lambda r:r['activity'].update(fictional=False),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['prior_count_hashes'].update({'index.html':'0'*64}),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                r=read(REVIEW)
                change(r)
                check(r)


if __name__=='__main__':
    unittest.main()
