import copy
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_high_information_quality import QUALITY, check


class QualityEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(QUALITY.read_text(encoding="utf-8"))

    def test_published_map(self):
        self.assertEqual(sum(check(self.data).values()), 12)

    def test_rejects_changed_source(self):
        self.data["source"]["source_sha256"] = "0" * 64
        with self.assertRaises(AssertionError):
            check(self.data)

    def test_rejects_missing_duplicate_and_reordered_descriptors(self):
        for rows in (self.data["descriptors"][:-1],
                     [self.data["descriptors"][0]] * 12,
                     list(reversed(self.data["descriptors"]))):
            data = copy.deepcopy(self.data)
            data["descriptors"] = rows
            with self.assertRaises(AssertionError):
                check(data)

    def test_rejects_unsupported_evidence_and_summary(self):
        for field, value in (("evidence", ["../outside.html"]),
                             ("evidence", ["computer/high/missing.html"]),
                             ("evidence", []), ("status", "verified")):
            data = copy.deepcopy(self.data)
            data["descriptors"][0][field] = value
            with self.assertRaises(AssertionError):
                check(data)
        self.data["summary"]["verified"] = 12
        with self.assertRaises(AssertionError):
            check(self.data)


if __name__ == "__main__":
    unittest.main()
