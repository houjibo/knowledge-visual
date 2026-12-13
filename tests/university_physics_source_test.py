"""Reject source loss and unsupported scope promotion in the mechanics reference."""

from copy import deepcopy
import json
from pathlib import Path
import sys
import unittest


sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_university_physics_source import INDEX, check_university_physics


class SourceScopeTest(unittest.TestCase):
    def setUp(self):
        self.index = json.loads(INDEX.read_text())

    def rejects(self, change):
        modified = deepcopy(self.index)
        change(modified)
        with self.assertRaises((AssertionError, KeyError, TypeError)):
            check_university_physics(modified)

    def test_actual_source_record(self):
        check_university_physics(self.index)

    def test_review_zero_cannot_be_counted_as_first_lesson(self):
        self.rejects(lambda d: d["review"].update(number=1))

    def test_short_week_and_last_lesson_cannot_disappear(self):
        self.rejects(lambda d: d["weeks"][5]["lessons"].pop())
        self.rejects(lambda d: d["weeks"][-1]["lessons"].pop())

    def test_textbook_has_its_own_numbers_and_unread_bodies(self):
        self.rejects(lambda d: d["textbook_chapters"].pop())
        self.rejects(lambda d: d["textbook_chapters"][0].update(body_reviewed_pdf_pages=[1]))
        self.rejects(lambda d: d["textbook_chapters"][24].update(resource_url=d["textbook_chapters"][24]["resource_url"].replace("25new/", "25/")))

    def test_source_reading_is_not_automatic_material_evidence(self):
        self.rejects(lambda d: d["weeks"][0]["lessons"][0].update(material_status="partial"))
        self.rejects(lambda d: d["boundaries"].update(national_required_count=37, national_coverage_ratio=1))

    def test_publisher_metadata_is_not_obtained_primary_body(self):
        self.rejects(lambda d: d["chinese_requirements_lead"].update(primary_body_obtained=True))
        self.rejects(lambda d: d["chinese_requirements_lead"].update(required_units=["mechanics"]))

    def test_selected_reading_locations_and_actual_read_pages_survive(self):
        self.rejects(lambda d: d["selected_reading_assignments"][1].update(sections=["4.4"]))
        self.rejects(lambda d: d["textbook_chapters"][3]["body_reviewed_pdf_pages"].append(27))


if __name__ == "__main__":
    unittest.main()
