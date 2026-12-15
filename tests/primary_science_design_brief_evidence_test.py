from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_science_design_brief import check_brief,read,REVIEW
from check_design_brief_history import previous_page


class DesignBriefEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_brief())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source_pages'].update({'103':'0'*64}),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(text_quality_assessed=True),
            lambda r:r['activity'].update(rotation=False),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
            lambda r:r.update(student_attainment=True),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                review=read(REVIEW);change(review);check_brief(review)

    def test_history_requires_all_markers(self):
        with self.assertRaises(AssertionError): previous_page(b'plain page')


if __name__=='__main__':
    unittest.main()
