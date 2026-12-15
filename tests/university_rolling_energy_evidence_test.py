from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_university_rolling_energy import check_energy,read,REVIEW
from check_rolling_energy_history import previous_energy_page


class RollingEnergyEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_energy())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(sections=['20.2']),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(student_attainment=True),
            lambda r:r['activity'].update(conservation_claim=True),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
        ):
            with self.subTest(change=change),self.assertRaises(AssertionError):
                r=read(REVIEW);change(r);check_energy(r)
        with self.assertRaises(AssertionError):previous_energy_page(b'plain page')


if __name__=='__main__':
    unittest.main()
