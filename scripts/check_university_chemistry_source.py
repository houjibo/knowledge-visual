"""Keep the representative chemistry course separate from material coverage."""

import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "docs/assessments/university-chemistry-source-scope-mit-2026-12-12.json"
BASE = "https://ocw.mit.edu/courses/5-111sc-principles-of-chemical-science-fall-2014/"
RANGES = ((1, 7), (8, 14), (15, 24), (25, 29), (30, 35))
NOTE_IDENTITIES = {
    ("5111", 15): (5, 789780, "1606c91200c1d4efd4f4a73089744e85a3d8c027f4980c1367de3a2f80e6111f", [1, 2, 3, 4, 5]),
    ("5111", 16): (5, 303630, "f396890679afc4a427d4157a27ebe313256709d9b94385c745cf6ad11d4f2902", [1, 2]),
    ("5111", 17): (6, 867410, "8a2de2725f8cddb7351e8534d07f0758e9d5b643b04b41eddb8dd61d460f08fa", [1, 2, 3]),
    ("560", 2): (7, 172392, "807f6aa758dc619bfb152caf76845407f7b2fc21599310b69cc6df4c4e8508c2", [2, 3, 6, 7]),
    ("560", 3): (5, 138781, "4c24d367f944dc489ca9ee463b1a186951ee86cb499d48a8b5fea1cb8876b772", [2, 3, 5]),
    ("560", 5): (6, 166930, "c52934444f51b66ca85bbfe3f2ed9b64381c6ca21e7c043932a81a632139817d", [2, 3, 4, 5, 6]),
}


def check_university_chemistry(index=None):
    data = json.loads(INDEX.read_text()) if index is None else index
    assert (data["source_id"], data["source_kind"], data["course_term"]) == (
        "UNI-C-MIT-5111SC", "representative-course", "Fall 2014")
    boundary = data["boundaries"]
    assert boundary["national_required_count"] is None and boundary["national_coverage_ratio"] is None
    assert boundary["material_mapping_status"] == "source-only"
    assert boundary["all_videos_reviewed"] is False and boundary["all_textbook_bodies_reviewed"] is False
    assert boundary["chinese_program_alignment"] == "pending-primary-body-and-program-scope"
    assert boundary["supplementary_lectures_added_to_core_count"] is False
    assert set(boundary["additional_course_sources_pending"]) == {"结构化学深化", "分析化学深化", "有机化学", "胶体与界面", "材料与高分子"}
    assert data["source_file"]["url"] == BASE + "pages/syllabus/"
    assert data["source_file"]["sha256"] == "a5e4ddb095179e9d5d6478e1ff8801e4ec07c10acfb26d8a89aa1bfded442815"
    assert [u["number"] for u in data["units"]] == list(range(1, 6))
    for unit, (start, end) in zip(data["units"], RANGES):
        assert unit["url"].startswith(BASE + "pages/unit-")
        assert unit["bytes"] > 120000 and re.fullmatch(r"[a-f0-9]{64}", unit["sha256"])
        assert [r["number"] for r in unit["lectures"]] == list(range(start, end + 1))
        for row in unit["lectures"]:
            assert row["url"].startswith(unit["url"] + "lecture-" + str(row["number"]))
            assert row["video_body_reviewed"] is False and row["material_status"] is None
    tasks = data["assignments"]
    assert tasks["campus_problem_set_count"] == 9
    assert tasks["ocw_distribution"] == "interspersed-in-individual-lectures"
    assert tasks["all_problem_bodies_reviewed"] is False and tasks["material_status"] is None
    exams = data["exams"]
    assert exams["count"] == 4 and exams["practice_exams_separate"] is True
    assert exams["url"] == BASE + "pages/exams/"
    assert exams["body_reviewed"] is False and exams["material_status"] is None
    books = data["textbook_references"]
    assert [(b["edition"], b["year"], b["isbn"]) for b in books] == [
        (5, 2010, "9781429239257"), (4, 2008, "9780716799030")]
    for book in books:
        assert book["body_obtained"] is False and book["table_of_contents_obtained"] is False
        assert book["material_status"] is None
    reading = data["selected_reading_assignments"]
    assert [r["lecture"] for r in reading] == [15, 16, 17]
    assert reading[0]["web_table"] == {"5th": ["7.13", "7.15", "7.16", "7.17", "7.18", "7.20"], "4th": ["6.13", "6.15", "6.16", "6.17", "6.18", "6.20"]}
    assert reading[1]["web_table"] == {"5th": ["8.1", "8.2", "8.8", "8.12", "8.13", "8.15"], "4th": ["7.1", "7.2", "7.8", "7.12", "7.13", "7.15"]}
    assert reading[2]["web_table"] == {"5th": ["8.16"], "4th": ["7.16"]}
    assert reading[2]["note_header"] == {"5th": ["8.8", "8.12", "8.13", "8.15", "8.16"], "4th": ["7.8", "7.12", "7.13", "7.15", "7.16"]}
    assert reading[2]["difference_preserved"] is True
    supplement = data["supplementary_course"]
    assert (supplement["source_id"], supplement["course_term"]) == ("UNI-C-MIT-560", "Spring 2008")
    notes = data["selected_notes"] + supplement["selected_notes"]
    assert [(n["course"], n["lecture"]) for n in notes] == list(NOTE_IDENTITIES)
    for note in notes:
        pages, size, sha, read = NOTE_IDENTITIES[note["course"], note["lecture"]]
        assert (note["pdf_pages"], note["bytes"], note["sha256"], note["inspected_pdf_pages"]) == (pages, size, sha, read)
        assert note["pdf_url"].startswith("https://ocw.mit.edu/courses/") and note["pdf_url"].endswith(".pdf")
        assert note["all_selected_pages_rendered_and_viewed"] is True
        assert note["all_pdf_pages_read"] is (note["course"] == "5111" and note["lecture"] == 15)
        assert note["material_status"] is None
    assert supplement["work_convention"] == dict(source="work-on-system-positive", source_first_law="delta_U=q+w", site="work-by-system-positive", site_first_law="delta_U=Q-W", conversion="W=-w")
    assert len(supplement["source_issues"]) == 1
    issue = supplement["source_issues"][0]
    assert (issue["lecture"], issue["pdf_page"], issue["printed_page"], issue["contradicting_pdf_page"]) == (5, 2, 1, 3)
    assert issue["observed_inequality"] == "T2 > T1" and issue["verified_visually"] is True
    domestic = data["chinese_requirements"]
    assert domestic["primary_body_obtained"] is False and domestic["applicable_program_obtained"] is False
    assert domestic["required_units"] is None and domestic["coverage_ratio"] is None


if __name__ == "__main__":
    check_university_chemistry()
    print("University chemistry source organization checked; material and national coverage remain unknown.")
