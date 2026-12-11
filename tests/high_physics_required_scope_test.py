"""Protect the physics source divisions while letting material statuses evolve."""

import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_high_physics_required_scope import INDEX, MAPS, check_required_physics, read


class RequiredPhysicsScopeTests(unittest.TestCase):
    def setUp(self):
        self.scope = read(INDEX)

    def test_selective_number_cannot_extend_required_topic(self):
        topic = self.scope["modules"][0]["topics"][0]
        topic["requirements"].append(dict(number="1.1.1", printed_pages=[23], focus="动量"))
        with self.assertRaises(AssertionError):
            check_required_physics(self.scope)

    def test_split_clause_keeps_both_printed_pages(self):
        self.scope["modules"][1]["topics"][0]["requirements"][1]["printed_pages"] = [13]
        with self.assertRaises(AssertionError):
            check_required_physics(self.scope)

    def test_teaching_tip_cannot_be_counted_as_academic_paragraph(self):
        self.scope["modules"][2]["academic_paragraphs"].append(dict(paragraph=5, printed_pages=[22], focus="教学提示"))
        with self.assertRaises(AssertionError):
            check_required_physics(self.scope)

    def test_required_and_selective_experiments_restart_numbering(self):
        self.scope["student_experiments"]["selective_required"][0]["number"] = 13
        with self.assertRaises(AssertionError):
            check_required_physics(self.scope)

    def test_historical_graduation_threshold_cannot_replace_current(self):
        self.scope["quality"]["graduation_level"] = 2
        with self.assertRaises(AssertionError):
            check_required_physics(self.scope)

    def test_status_comes_from_the_referenced_material_map(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            for module in self.scope["modules"]:
                for filename in [module["academic_map"], *(topic["content_map"] for topic in module["topics"])]:
                    if filename:
                        shutil.copyfile(MAPS / filename, directory / filename)
            before, original_academic = check_required_physics(self.scope, directory)
            path = directory / self.scope["modules"][0]["topics"][0]["content_map"]
            mapping = read(path)
            row = mapping["requirements"][0]
            changed = "unmapped" if row["status"] != "unmapped" else "partial"
            row["status"] = changed
            path.write_text(json.dumps(mapping), encoding="utf-8")
            after, academic = check_required_physics(self.scope, directory)
            self.assertEqual(after[changed], before[changed] + 1)
            self.assertEqual(academic, original_academic)


if __name__ == "__main__":
    unittest.main()
