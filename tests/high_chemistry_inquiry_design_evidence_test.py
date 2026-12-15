from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_high_chemistry_inquiry_design import check_inquiry,read,REVIEW
from check_high_chemistry_inquiry_history import previous_page


class ChemistryInquiryEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_inquiry())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(printed_page=15),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(student_attainment=True),
            lambda r:r.update(tasks=['temperature']),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                r=read(REVIEW);change(r);check_inquiry(r)
        with self.assertRaises(AssertionError):previous_page(b'plain page')


if __name__=='__main__':
    unittest.main()
