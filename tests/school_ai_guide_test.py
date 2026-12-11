from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_school_ai_guide import check, read_record


class SchoolAIGuideTest(unittest.TestCase):
    def test_reviewed_record(self):
        check(read_record())

    def test_guidance_is_not_a_compulsory_denominator(self):
        record = read_record()
        record['national_curriculum_denominator'] = 12
        with self.assertRaises(AssertionError):
            check(record)

    def test_publication_announcement_cannot_replace_the_full_guide(self):
        record = read_record()
        record['publications']['society'] = record['publications']['release']
        with self.assertRaises(AssertionError):
            check(record)

    def test_stage_paragraphs_cannot_be_substituted(self):
        record = read_record()
        record['paragraphs']['primary'][0]['paragraph_sha256'] = record['paragraphs']['middle'][0]['paragraph_sha256']
        with self.assertRaises(AssertionError):
            check(record)

    def test_middle_label_handling_cannot_count_as_primary_practice(self):
        record = read_record()
        record['primary_review'][1]['direct'].append('labels')
        with self.assertRaises(AssertionError):
            check(record)

    def test_supporting_privacy_example_keeps_its_own_subject(self):
        record = read_record()
        record['primary_review'][3]['direct'] = ['sharing']
        with self.assertRaises(AssertionError):
            check(record)

    def test_observed_example_overlap_cannot_be_reported_as_unseen(self):
        record = read_record()
        fruit = next(f for f in record['public_flows'] if f['kind'] == 'fruit')
        fruit['observed']['priorIdenticalDrawings'][0] = []
        with self.assertRaises(AssertionError):
            check(record)


if __name__ == '__main__':
    unittest.main()
