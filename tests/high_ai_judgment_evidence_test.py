from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_high_ai_judgment_evidence import REVIEW, SOURCE, check_judgment, read


class HighAiJudgmentEvidenceTest(unittest.TestCase):
    def test_current_review(self):
        self.assertTrue(check_judgment())

    def test_scope_and_calculations(self):
        for change in (
            lambda d: d['publication'].update(successful_jobs=0),
            lambda d: d['dimensions'][0].update(direct=['genai'], status='partial'),
            lambda d: d['dimensions'][2].update(status='verified'),
            lambda d: d['activity']['threshold_4'].update(review=6),
            lambda d: d['activity'].update(progress_awarded=True),
            lambda d: d.update(student_attainment=True),
            lambda d: d.update(national_curriculum_denominator=4),
            lambda d: d['images'][0].update(sha256='0' * 64),
            lambda d: d['resources'].update({next(iter(d['resources'])): '0' * 64}),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                review = read(REVIEW)
                change(review)
                check_judgment(review=review)

    def test_source_stage_and_paragraphs(self):
        source = read(SOURCE)
        source['paragraphs']['high'].pop()
        with self.assertRaises(AssertionError):
            check_judgment(source=source)


if __name__ == '__main__':
    unittest.main()
