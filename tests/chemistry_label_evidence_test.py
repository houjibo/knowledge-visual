from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_chemistry_label_evidence import MAPS, REVIEW, SOURCE, check_labels, load


class ChemistryLabelEvidenceTest(unittest.TestCase):
    def test_current_evidence(self):
        self.assertTrue(check_labels())

    def test_source_identity_and_scope(self):
        for change in (
            lambda d: d['attachment'].update(sha256='0' * 64),
            lambda d: d['identity'].update(national_issuer_file_identity_verified=True),
            lambda d: d['corroboration']['publisher_interpretation'].update(is_course_standard_itself=True),
            lambda d: d['review_scope'].update(other_topics_fully_mapped=True),
            lambda d: d['review_scope']['academic_locators'].pop(),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                source = load(SOURCE)
                change(source)
                check_labels(source=source)

    def test_calculation_evidence_and_claims(self):
        for change in (
            lambda d: d['flows'][0]['answers'].update(calciumB=0.55),
            lambda d: d['flows'][1]['answers'].update(perTablet='A'),
            lambda d: d['flows'][0].update(progress_awarded=True),
            lambda d: d.update(learning_attainment_claim=True),
            lambda d: d.update(physical_label_review_completed=True),
            lambda d: d['resources'].update({next(iter(d['resources'])): '0' * 64}),
            lambda d: d['images'][0].update(sha256='0' * 64),
            lambda d: d['images'][1].update(actually_viewed=False),
            lambda d: d['publication'].update(site_files_modified=True),
            lambda d: d['publication']['jobs'].update(deploy='failure'),
            lambda d: d['publication']['matching_resources'].pop(),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = load(REVIEW)
                change(review)
                check_labels(review=review)

    def test_diagnostic_cannot_claim_verification(self):
        maps = [load(path) for path in MAPS]
        row = next(r for r in maps[1]['requirements'] if r['source_locator'] == '3/academic/2')
        next(d for d in row['diagnostic_checks'] if d['key'] == 'label-comparison')['status'] = 'verified'
        with self.assertRaises(AssertionError):
            check_labels(maps=maps)


if __name__ == '__main__':
    unittest.main()
