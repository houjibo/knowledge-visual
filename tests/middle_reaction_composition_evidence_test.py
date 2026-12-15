from pathlib import Path
import sys
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from check_middle_reaction_composition import check_reaction,read,REVIEW
from check_reaction_composition_history import previous_equation_page


class ReactionCompositionEvidenceTest(unittest.TestCase):
    def test_current(self):
        self.assertTrue(check_reaction())

    def test_changed_claims_fail(self):
        for change in (
            lambda r:r['source'].update(national_issuer_file_identity_verified=True),
            lambda r:r.update(previous_page_sha256='0'*64),
            lambda r:r['mapping'].update(content='verified'),
            lambda r:r['activity']['water'].update(per_product=[4,2]),
            lambda r:r['activity'].update(physical_experiment=True),
            lambda r:r['resources'].update({next(iter(r['resources'])):'0'*64}),
            lambda r:r['images'][0].update(actually_viewed=False),
            lambda r:r['full_check'].update(exit=1),
            lambda r:r.update(student_attainment=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review=read(REVIEW);change(review);check_reaction(review)

    def test_history_markers_required(self):
        for raw in (b'plain page',b'<!-- reaction-composition:style:start -->'*2):
            with self.assertRaises(AssertionError):
                previous_equation_page(raw)


if __name__=='__main__':
    unittest.main()
