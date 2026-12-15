from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_search_general_average import check_general,read,REVIEW
from check_search_general_average_history import previous_page


class GeneralAverageEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_general())

    def test_claims_and_history_are_bounded(self):
        for change in (
            lambda r:r.update(source_pdf_page=30),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(real_workload=True),
            lambda r:r['model'].update(missing_distribution='arbitrary'),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                review=read(REVIEW);change(review);check_general(review)
        with self.assertRaises(AssertionError): previous_page(b'plain page')


if __name__=='__main__':
    unittest.main()
