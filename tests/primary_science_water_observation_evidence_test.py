from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_primary_science_water_observation import check_water, read, REVIEW
from check_water_observation_history import previous_water_page


class WaterObservationEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_water())

    def test_changed_claims_fail(self):
        for change in (
            lambda r: r['source'].update(printed_page=20),
            lambda r: r.update(previous_page_sha256='0'*64),
            lambda r: r['activity'].update(physical_observation=True),
            lambda r: r['activity']['samples']['B'].update(odor='none'),
            lambda r: r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r: r['images'][0].update(actually_viewed=False),
            lambda r: r['full_check'].update(exit=1),
            lambda r: r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW); change(review); check_water(review)

    def test_history_markers_required(self):
        for raw in (b'plain page',b'<!-- water-observation:start -->'*2):
            with self.assertRaises(AssertionError):
                previous_water_page(raw)


if __name__=='__main__':
    unittest.main()
