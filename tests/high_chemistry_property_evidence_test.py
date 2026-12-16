import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_high_chemistry_property_evidence import check, read, REVIEW


class PropertyEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check())

    def test_reject_changed_claims(self):
        for change in (
            lambda r:r['source'].update(printed_page=15),
            lambda r:r['mapping'].update(real_experiment=True),
            lambda r:r['activity'].update(tasks=['carbonate']),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                r=read(REVIEW)
                change(r)
                check(r)


if __name__=='__main__':
    unittest.main()
