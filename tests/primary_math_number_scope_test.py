"""Guard against counting examples or a different source dimension as requirements."""

import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from check_primary_math_number_scope import MAP, SOURCE, check_number_scope, read


class NumberScopeTest(unittest.TestCase):
    def setUp(self):
        self.source = read(SOURCE)
        self.content = read(MAP)
        self.academic = read(MAP.with_name(MAP.stem + '-academic.json'))

    def check(self):
        check_number_scope(self.source, self.content, self.academic)

    def test_reviewed_structure(self):
        self.check()

    def test_quantity_relationships_have_their_own_numbering(self):
        self.source['pages']['stage_one_algebra'][0]['content']['numbers'].extend([1, 2])
        with self.assertRaises(AssertionError):
            self.check()

    def test_quality_paragraphs_are_separate(self):
        self.academic['requirements'].append(dict(self.academic['requirements'][-1], id=self.academic['id']+'-3'))
        with self.assertRaises(AssertionError):
            self.check()

    def test_current_and_corrected_historical_pdfs_have_distinct_offsets(self):
        self.source['current']['printed_to_file_offset'] = self.source['historical']['printed_to_file_offset']
        with self.assertRaises(AssertionError):
            self.check()

    def test_example_pages_cannot_substitute_for_numbered_requirements(self):
        self.content['requirements'][0]['printed_pages'] = [99]
        with self.assertRaises(AssertionError):
            self.check()


if __name__ == '__main__':
    unittest.main()
