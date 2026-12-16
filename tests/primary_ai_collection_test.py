import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_ai_collection import check,read,REVIEW


class CollectionEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_reject_overclaims(self):
        for change in (
            lambda r:r['scope'].update(student_attainment=True),
            lambda r:r['scope'].update(records_persisted=True),
            lambda r:r['source'].update(paragraph_sha256='0'*64),
            lambda r:r['activity'].update(minimum_categories=1),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                r=read(REVIEW)
                change(r)
                check(r)


if __name__=='__main__':
    unittest.main()
