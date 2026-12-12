"""Reject lost source locations and invented chemistry coverage claims."""

from copy import deepcopy
import json
from pathlib import Path
import sys
import unittest


sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_university_chemistry_source import INDEX, check_university_chemistry


class SourceScopeTest(unittest.TestCase):
    def setUp(self):
        self.index = json.loads(INDEX.read_text())

    def rejects(self, mutation):
        changed = deepcopy(self.index)
        mutation(changed)
        with self.assertRaises((AssertionError, KeyError, TypeError)):
            check_university_chemistry(changed)

    def test_observed_record(self):
        check_university_chemistry(self.index)

    def test_core_units_cannot_lose_or_gain_lectures(self):
        self.rejects(lambda d: d["units"][2]["lectures"].pop())
        self.rejects(lambda d: d["units"][-1]["lectures"].append(d["units"][0]["lectures"][0]))
        self.rejects(lambda d: d["boundaries"].update(supplementary_lectures_added_to_core_count=True))

    def test_assignments_are_not_one_set_per_lecture(self):
        self.rejects(lambda d: d["assignments"].update(campus_problem_set_count=35))
        self.rejects(lambda d: d["exams"].update(practice_exams_separate=False))

    def test_editions_and_two_reading_locations_stay_distinct(self):
        self.rejects(lambda d: d["textbook_references"][0].update(edition=4))
        self.rejects(lambda d: d["selected_reading_assignments"][2].update(web_table=d["selected_reading_assignments"][2]["note_header"]))

    def test_selected_pages_are_not_full_textbook_or_video_review(self):
        self.rejects(lambda d: d["selected_notes"][1]["inspected_pdf_pages"].append(5))
        self.rejects(lambda d: d["textbook_references"][0].update(body_obtained=True))
        self.rejects(lambda d: d["units"][0]["lectures"][0].update(video_body_reviewed=True))

    def test_sign_convention_and_source_typo_cannot_be_silently_rewritten(self):
        self.rejects(lambda d: d["supplementary_course"]["work_convention"].update(conversion="W=w"))
        self.rejects(lambda d: d["supplementary_course"].update(source_issues=[]))
        self.rejects(lambda d: d["supplementary_course"]["source_issues"][0].update(observed_inequality="T2 < T1"))

    def test_source_listing_is_not_material_or_national_attainment(self):
        self.rejects(lambda d: d["units"][0]["lectures"][0].update(material_status="partial"))
        self.rejects(lambda d: d["boundaries"].update(national_required_count=35, national_coverage_ratio=1))
        self.rejects(lambda d: d["chinese_requirements"].update(primary_body_obtained=True))


if __name__ == "__main__":
    unittest.main()
