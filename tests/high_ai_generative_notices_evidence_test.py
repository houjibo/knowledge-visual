from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_high_ai_generative_notices import check_notices, read, REVIEW


class GenerativeNoticesEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_notices())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['sources']['guide'].update(sha256='0'*64),
            lambda r: r['mapping'].update(status='verified'),
            lambda r: r['catalog_entry'].update(title='changed'),
            lambda r: r['count_rebinding'].update({'index.html':'0'*64}),
            lambda r: r['activity'].update(live_model=True),
            lambda r: r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW)
                change(review)
                check_notices(review)


if __name__ == '__main__':
    unittest.main()
