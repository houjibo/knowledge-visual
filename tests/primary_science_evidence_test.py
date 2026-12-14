import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_primary_science_evidence import AIR_REVIEW, ENGINEERING, ENGINEERING_REVIEW, PREFIX, SOURCE, check_air_review, check_design_review, check_mapping, check_material, check_primary_science, check_source, read


class PrimaryScienceEvidenceTest(unittest.TestCase):
    def test_current_source_and_material(self):
        check_primary_science()

    def test_gap_in_numbered_range_is_rejected(self):
        data = read(SOURCE)
        data['reference_structure']['concepts'][0]['primary_bands']['1–2']['source_groups'][1]['first'] += 1
        with self.assertRaises(AssertionError):
            check_source(data)

    def test_previous_practice_counts_cannot_replace_current_ones(self):
        data = read(SOURCE)
        data['other_dimensions']['required_inquiry_practice']['band_counts'] = data['historical_comparison']['appendix4_primary_counts']
        with self.assertRaises(AssertionError):
            check_source(data)

    def test_air_cannot_be_credited_from_a_density_calculation(self):
        content = read(PREFIX + '.json')
        content['requirements'][2].update(status='partial', evidence=['science/sink-float.html'])
        with self.assertRaises(AssertionError):
            check_mapping(read(SOURCE), content, read(PREFIX + '-academic.json'))

    def test_air_mapping_keeps_simulation_and_physical_observation_separate(self):
        review = read(AIR_REVIEW)
        review['physical_observation_completed'] = True
        with self.assertRaises(AssertionError):
            check_air_review(review)

    def test_records_belong_to_actual_student_choices(self):
        review = read(ENGINEERING_REVIEW)['classification_recheck']
        review['flows'][0]['observed']['afterReset'] = ''
        with self.assertRaises(AssertionError):
            check_material(review)


    def test_sketch_cannot_count_as_physical_prototype(self):
        content = read(ENGINEERING + '.json')
        content['requirements'][4].update(status='partial', evidence=['science/materials.html'])
        with self.assertRaises(AssertionError):
            check_design_review(read(ENGINEERING_REVIEW), content, read(ENGINEERING + '-academic.json'))

    def test_design_decision_requires_an_independent_first_attempt(self):
        review = read(ENGINEERING_REVIEW)
        review['design']['flows'][0]['observed']['beforeJudgement'] += '积木能平放'
        with self.assertRaises(AssertionError):
            check_design_review(review, read(ENGINEERING + '.json'), read(ENGINEERING + '-academic.json'))


if __name__ == '__main__':
    unittest.main()
