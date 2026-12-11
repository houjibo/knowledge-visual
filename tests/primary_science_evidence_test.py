import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_primary_science_evidence import MATERIAL, PREFIX, SOURCE, check_mapping, check_material, check_primary_science, check_source, read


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
        content['requirements'][2].update(status='partial', evidence=['science/materials.html'])
        with self.assertRaises(AssertionError):
            check_mapping(read(SOURCE), content, read(PREFIX + '-academic.json'))

    def test_records_belong_to_actual_student_choices(self):
        review = read(MATERIAL)
        review['flows'][0]['observed']['afterReset'] = ''
        with self.assertRaises(AssertionError):
            check_material(review)


if __name__ == '__main__':
    unittest.main()
