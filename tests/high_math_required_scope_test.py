"""Reject regressions in the required course index without freezing teaching progress."""

import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_high_math_required_scope import INDEX, MAPS, check_required_scope, read_json


class RequiredMathematicsScopeTests(unittest.TestCase):
    def setUp(self):
        self.index = read_json(INDEX)

    def test_missing_unit(self):
        self.index["themes"][0]["units"].pop()
        with self.assertRaises(AssertionError):
            check_required_scope(self.index)

    def test_starred_function_history(self):
        self.index["themes"][1]["units"][0]["starred_requirement_ids"].clear()
        with self.assertRaises(AssertionError):
            check_required_scope(self.index)

    def test_competency_emphasis_is_separate(self):
        theme = self.index["themes"][2]
        theme["performance_paragraphs"].append({"paragraph": 5, "focus": "段末素养重点", "material_audit": None})
        with self.assertRaises(AssertionError):
            check_required_scope(self.index)

    def test_audited_paragraph_cannot_be_reassigned(self):
        paragraphs = self.index["themes"][2]["performance_paragraphs"]
        paragraphs[1]["material_audit"], paragraphs[3]["material_audit"] = None, paragraphs[1]["material_audit"]
        with self.assertRaises(AssertionError):
            check_required_scope(self.index)

    def test_edition_digest_must_match_the_source(self):
        self.index["source"]["sha256"] = "0" * 64
        with self.assertRaises(AssertionError):
            check_required_scope(self.index)

    def test_content_updates_flow_through_the_existing_map(self):
        with tempfile.TemporaryDirectory() as tmp:
            maps = Path(tmp)
            for path in MAPS.glob("high-math-*-hs25*.json"):
                shutil.copyfile(path, maps / path.name)
            file = maps / self.index["themes"][0]["units"][0]["map"]
            data = read_json(file)
            original, original_academic = check_required_scope(self.index, maps)
            previous = data["requirements"][0]["status"]
            changed = "unmapped" if previous != "unmapped" else "partial"
            data["requirements"][0]["status"] = changed
            file.write_text(json.dumps(data), encoding="utf-8")
            updated, updated_academic = check_required_scope(self.index, maps)
            self.assertEqual(updated["mandatory"][changed], original["mandatory"][changed] + 1)
            self.assertEqual(updated["optional"], original["optional"])
            self.assertEqual(updated_academic, original_academic)


if __name__ == "__main__":
    unittest.main()
