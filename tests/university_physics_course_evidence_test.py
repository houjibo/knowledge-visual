"""Keep the bounded MIT 8.01SC material map tied to its source and scope."""

import copy
import json
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from check_university_physics_course_evidence import check_university_physics_course_map


MAP_PATH = ROOT / "docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json"


class UniversityPhysicsCourseEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(MAP_PATH.read_text(encoding="utf-8"))

    def check(self):
        check_university_physics_course_map(MAP_PATH, self.data, ROOT)

    def test_source_lessons_and_selected_material_fingerprints(self):
        self.check()

    def test_lesson_cannot_be_omitted_duplicated_or_reordered(self):
        self.data["lesson_audits"].pop()
        with self.assertRaisesRegex(AssertionError, "lesson omission"):
            self.check()
        self.setUp()
        self.data["lesson_audits"][1] = copy.deepcopy(self.data["lesson_audits"][0])
        with self.assertRaisesRegex(AssertionError, "lesson IDs/order"):
            self.check()
        self.setUp()
        self.data["lesson_audits"][0], self.data["lesson_audits"][1] = self.data["lesson_audits"][1], self.data["lesson_audits"][0]
        with self.assertRaisesRegex(AssertionError, "lesson IDs/order"):
            self.check()

    def test_source_title_or_url_drift_requires_remapping(self):
        self.data["lesson_audits"][0]["topic_zh"] = "changed title"
        with self.assertRaisesRegex(AssertionError, "source locator drift"):
            self.check()
        self.setUp()
        self.data["lesson_audits"][0]["source_url"] = "https://example.com/"
        with self.assertRaisesRegex(AssertionError, "source locator drift"):
            self.check()

    def test_partial_and_unmapped_evidence_are_distinct(self):
        self.data["lesson_audits"][0]["evidence"] = []
        with self.assertRaisesRegex(AssertionError, "no selected learning page"):
            self.check()
        self.setUp()
        row = next(item for item in self.data["lesson_audits"] if item["status"] == "unmapped")
        row["evidence"] = ["physics/uni/mechanics.html"]
        with self.assertRaisesRegex(AssertionError, "unmapped row has direct evidence"):
            self.check()

    def test_map_cannot_claim_full_coverage_or_attainment(self):
        self.data["coverage_percentage"] = 25 / 37
        with self.assertRaisesRegex(AssertionError, "unsupported coverage ratio"):
            self.check()
        self.setUp()
        self.data["global_stage_mapping_complete"] = True
        with self.assertRaisesRegex(AssertionError, "unsupported global"):
            self.check()
        self.setUp()
        self.data["lesson_audits"][0]["attainment_claim"] = True
        with self.assertRaisesRegex(AssertionError, "L01"):
            self.check()

    def test_status_counts_are_fixed_to_the_reviewed_scope(self):
        self.data["lesson_audits"][0]["status"] = "verified"
        with self.assertRaisesRegex(AssertionError, "unsupported status"):
            self.check()
        self.setUp()
        self.data["lesson_audit_counts"]["unmapped"] = 4
        with self.assertRaisesRegex(AssertionError, "status totals drifted"):
            self.check()

    def test_center_of_mass_is_a_bounded_partial_slice(self):
        row = next(item for item in self.data["lesson_audits"] if item["lesson"] == 17)
        self.assertEqual(row["status"], "partial")
        self.assertFalse(row["attainment_claim"])
        self.assertIn("physics/uni/assets/center-of-mass-model.js", row["evidence"])
        self.assertIn("tests/center-of-mass-model.test.js", row["evidence"])
        self.assertIn("tests/browser/university-center-of-mass-motion.spec.js", row["evidence"])
        self.assertIn("docs/assessments/university-physics-center-of-mass-review-2026-12-14.md", row["evidence"])
        self.assertIn("连续质量", row["gap"])
        self.assertIn("三维", row["gap"])
        self.assertEqual(self.data["lesson_audit_counts"]["partial"], 32)
        self.assertEqual(self.data["lesson_audit_counts"]["unmapped"], 5)
        self.check()

    def test_potential_diagram_is_a_bounded_partial_slice(self):
        row = next(item for item in self.data["lesson_audits"] if item["lesson"] == 25)
        self.assertEqual(row["status"], "partial")
        self.assertFalse(row["attainment_claim"])
        self.assertIn("physics/uni/assets/potential-diagram-model.js", row["evidence"])
        self.assertIn("完整视频", row["gap"])
        self.check()

    def test_point_particle_angular_momentum_is_a_bounded_partial_slice(self):
        row = next(item for item in self.data["lesson_audits"] if item["lesson"] == 32)
        self.assertEqual(row["status"], "partial")
        self.assertFalse(row["attainment_claim"])
        self.assertIn("physics/uni/assets/point-particle-angular-momentum-model.js", row["evidence"])
        self.assertIn("tests/browser/university-point-particle-angular-momentum.spec.js", row["evidence"])
        self.assertIn("三维", row["gap"])
        self.check()

    def test_rolling_is_bounded_to_kinematics(self):
        row = next(item for item in self.data["lesson_audits"] if item["lesson"] == 35)
        self.assertEqual(row["status"], "partial")
        self.assertIn("physics/uni/assets/rolling-kinematics-model.js", row["evidence"])
        self.assertEqual(next(item for item in self.data["lesson_audits"] if item["lesson"] == 36)["status"], "partial")
        self.assertEqual(next(item for item in self.data["lesson_audits"] if item["lesson"] == 37)["status"], "partial")
        self.check()

    def test_changed_material_hash_requires_reaudit(self):
        name = next(iter(self.data["evidence_snapshot"]["path_sha256"]))
        self.data["evidence_snapshot"]["path_sha256"][name] = "0" * 64
        with self.assertRaisesRegex(AssertionError, "learning material changed"):
            self.check()


if __name__ == "__main__":
    unittest.main()
