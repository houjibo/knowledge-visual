"""Protect chemistry edition, numbering and source-dimension boundaries."""

from pathlib import Path
import json
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_high_chemistry_required_scope import INDEX, MAPS, check_required_chemistry, read


class RequiredChemistryScopeTests(unittest.TestCase):
    def setUp(self):
        self.scope = read(INDEX)

    def test_status_follows_the_referenced_material_map(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            for theme in self.scope["themes"]:
                for filename in (theme["content_map"], theme["academic_map"]):
                    if filename:
                        shutil.copyfile(MAPS / filename, directory / filename)
            before, original_academic = check_required_chemistry(self.scope, directory)
            path = directory / self.scope["themes"][0]["content_map"]
            mapping = read(path)
            row = mapping["requirements"][0]
            changed = "unmapped" if row["status"] != "unmapped" else "partial"
            row["status"] = changed
            path.write_text(json.dumps(mapping), encoding="utf-8")
            after, academic = check_required_chemistry(self.scope, directory)
            self.assertEqual(after[changed], before[changed] + 1)
            self.assertEqual(academic, original_academic)

    def test_an_experiment_group_cannot_be_removed_from_content(self):
        self.scope["themes"][0]["content_requirements"].pop()
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)

    def test_a_split_content_group_keeps_its_continuation_page(self):
        self.scope["themes"][1]["content_requirements"][-1]["printed_pages"] = [15]
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)

    def test_current_organic_safety_item_cannot_merge_into_previous_item(self):
        self.scope["themes"][3]["academic_requirements"].pop()
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)

    def test_historical_organic_list_keeps_four_items(self):
        self.scope["themes"][3]["comparison_academic_requirements"].append(dict(number=5, printed_pages=[23]))
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)

    def test_selective_experiments_restart_their_original_sequence(self):
        self.scope["student_experiments"]["selective_required"][0]["number"] = 10
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)

    def test_chemistry_quality_cannot_inherit_the_physics_threshold(self):
        self.scope["quality"]["graduation_level"] = 1
        with self.assertRaises(AssertionError):
            check_required_chemistry(self.scope)


if __name__ == "__main__":
    unittest.main()
