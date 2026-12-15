from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_data_story import check_story, read
from check_primary_story_history import previous_data_check_page


class PrimaryDataStoryEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_story())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r.update(source_record_sha256='0' * 64),
            lambda r: r.update(previous_page_sha256='0' * 64),
            lambda r: r['source_locator'].update(content_order=7),
            lambda r: r['activity'].update(real_collection=True),
            lambda r: r['activity'].update(claim_scope='causal'),
            lambda r: r['resources'].update({next(iter(r['resources'])): '0' * 64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r['publication'].update(successful_jobs=6),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read()
                change(review)
                check_story(review)

    def test_history_markers_required(self):
        for raw in (b'plain page', b'<!-- data-story-activity:start -->' * 2):
            with self.assertRaises(AssertionError):
                previous_data_check_page(raw)


if __name__ == '__main__':
    unittest.main()
