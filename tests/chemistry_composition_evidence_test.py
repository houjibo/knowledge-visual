from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_chemistry_composition_evidence import ACADEMIC_MAP, ADJACENT, FORMULA, MAP, SOURCE, check_composition, load


class ChemistryCompositionTest(unittest.TestCase):
    def test_current_materials(self):
        self.assertTrue(check_composition())

    def test_source_dimensions_and_images(self):
        for change in (lambda d: d['source']['read_scans'].pop('24'), lambda d: d.update(official_pdf_identity_verified=True)):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                data = load(SOURCE)
                change(data)
                check_composition(data)
        maps = [load(MAP), load(ACADEMIC_MAP)]
        maps[1]['requirements'][1]['printed_pages'] = [24]
        with self.assertRaises(AssertionError):
            check_composition(maps=maps)
        maps = [load(MAP), load(ACADEMIC_MAP)]
        maps[0]['requirements'].append(maps[1]['requirements'][0])
        with self.assertRaises(AssertionError):
            check_composition(maps=maps)

    def test_simulation_and_worked_examples_cannot_certify_performance(self):
        for index, locator, activity in [(0, '3.5/(1)', 'water'), (1, '3/academic/3', 'equation')]:
            with self.subTest(locator=locator), self.assertRaises(AssertionError):
                maps = [load(MAP), load(ACADEMIC_MAP)]
                row = next(r for r in maps[index]['requirements'] if r['source_locator'] == locator)
                row.update(direct=[activity], related=[], status='partial')
                check_composition(maps=maps)

    def test_lookup_cannot_substitute_for_independent_classification(self):
        maps = [load(MAP), load(ACADEMIC_MAP)]
        checks = maps[1]['requirements'][0]['diagnostic_checks']
        classification = next(item for item in checks if item['key'] == 'substance-classification')
        classification.update(status='partial', evidence=['chemistry/middle/04-atom-element.html'])
        with self.assertRaises(AssertionError):
            check_composition(maps=maps)

    def test_current_formula_evidence_requires_both_zero_sums_and_correct_feedback(self):
        for change in (
            lambda o: o['saltDouble'].update(feedback='有效的化学式'),
            lambda o: o['peroxideRatio'].update(feedback='写法正确'),
            lambda o: o['waterBefore'].update(negative='-2'),
            lambda o: o['saltMass'].update(quantity='相对分子质量'),
            lambda o: o['glucose'].update(atoms='4'),
            lambda o: o.update(explorationDone=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                record = load(FORMULA)
                change(record['flows'][0]['observed'])
                check_composition(formula=record)

    def test_historical_formula_observation_cannot_stand_in_for_current_material(self):
        data = load(SOURCE)
        data['materials']['formula']['observation'] = ADJACENT
        with self.assertRaises(AssertionError):
            check_composition(data)
        with self.assertRaises(AssertionError):
            check_composition(formula=load(ADJACENT))

    def test_mismatched_results_and_material_bytes(self):
        for change in (
            lambda f: f['observed']['co2'].update(total='42'),
            lambda f: f['observed']['salt'].update(feedback='请约简'),
            lambda f: f['loaded'][0].update(sha256='0' * 64),
            lambda f: f.update(faultInjection=True),
        ):
            with self.subTest(change=change), self.assertRaises(AssertionError):
                record = load(ADJACENT)
                change(next(f for f in record['flows'] if f['topic'] == 'formula'))
                check_composition(adjacent=record)


if __name__ == '__main__':
    unittest.main()
