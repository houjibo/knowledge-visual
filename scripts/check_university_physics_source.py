"""Validate the selected mechanics reference without inferring course coverage."""

import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "docs/assessments/university-physics-source-scope-mit-2026-12-12.json"
WEEK_LESSONS = ((1, 3), (4, 7), (8, 11), (12, 14), (15, 17), (18, 19), (20, 22), (23, 25), (26, 27), (28, 31), (32, 34), (35, 37))
PDF_IDENTITIES = {
    3: (32, 4420119, "5763dcdc492787b6870c1766bf2d39bc240b656737b4a88387043ce18258dbd1"),
    4: (27, 3164262, "acff3282002ca05f25bd5b0395bcddb78a1144008050130165004d747ab88000"),
    5: (16, 2316314, "688a232388f914ed834e02b28ba343c10b3866e23c3cd94ff38f859957d0c5ec"),
    7: (10, 711259, "a8bd3d0b24251600124e09c894d8f495c4e013397ecb77bb03f09b6aeba0dfc4"),
}
BASE = "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/"


def check_university_physics(index=None):
    data = json.loads(INDEX.read_text()) if index is None else index
    assert data["source_kind"] == "representative-course"
    assert data["source_id"] == "UNI-P-MIT-801SC"
    assert (data["course_term"], data["notes_correction_year"]) == ("Fall 2016", 2022)
    boundary = data["boundaries"]
    assert boundary["national_required_count"] is None
    assert boundary["national_coverage_ratio"] is None
    assert boundary["material_mapping_status"] == "source-only"
    assert boundary["all_videos_reviewed"] is False
    assert boundary["all_textbook_bodies_reviewed"] is False
    assert boundary["chinese_program_alignment"] == "pending-primary-body-and-program-scope"
    assert set(boundary["other_course_sources_pending"]) == {"电磁学", "热学", "近代物理"}
    files = data["source_files"]
    assert [row["kind"] for row in files] == ["syllabus", "textbook", "readings"]
    assert len({row["url"] for row in files}) == 3
    for row in files:
        assert row["url"].startswith(BASE + "pages/")
        assert row["bytes"] > 200000 and re.fullmatch(r"[a-f0-9]{64}", row["sha256"])
    review = data["review"]
    assert review["number"] == 0
    assert review["video_numbers"] == ["0." + str(n) for n in range(1, 7)]
    assert review["url"].startswith(BASE + "pages/review-vectors/")
    assert [row["number"] for row in data["weeks"]] == list(range(1, 13))
    lesson_rows = []
    for week, (start, end) in zip(data["weeks"], WEEK_LESSONS):
        assert [row["number"] for row in week["lessons"]] == list(range(start, end + 1))
        assert week["url"].startswith(BASE + "pages/week-" + str(week["number"]) + "-")
        for lesson in week["lessons"]:
            assert lesson["url"].startswith(week["url"])
        lesson_rows.extend(week["lessons"])
    deep = data["deep_dives"]
    assert [(row["number"], row["week"]) for row in deep] == [(1, 2), (2, 9), (3, 12)]
    for row in [review] + lesson_rows + deep:
        assert row["material_status"] is None and row["video_body_reviewed"] is False
    sets = data["problem_sets"]
    assert [row["number"] for row in sets] == list(range(1, 13))
    for row in sets:
        assert row["url"].endswith("/problem-set-" + str(row["number"]) + "/")
        assert row["body_reviewed"] is False and row["material_status"] is None
    chapters = data["textbook_chapters"]
    assert [row["number"] for row in chapters] == list(range(1, 32))
    for row in chapters:
        number = row["number"]
        resource_id = "mit8_01scs22_chapter" + str(number) + ("new" if number == 25 else "")
        assert row["resource_url"] == BASE + "resources/" + resource_id + "/"
        assert row["material_status"] is None
        if number in PDF_IDENTITIES:
            pdf = row["pdf"]
            assert (pdf["pdf_pages"], pdf["bytes"], pdf["sha256"]) == PDF_IDENTITIES[number]
            assert pdf["pdf"] == BASE + "mit8_01scs22_chapter" + str(number) + ".pdf"
            assert row["body_reviewed_pdf_pages"] == ([1, 2, 3, 4, 5, 9, 11, 12] if number == 4 else [1, 2])
        else:
            assert "pdf" not in row and row["body_reviewed_pdf_pages"] == []
    assert len(data["textbook_appendices"]) == 2
    for row in data["textbook_appendices"]:
        assert row["body_reviewed"] is False and row["material_status"] is None
    assert data["selected_reading_assignments"] == [
        dict(lesson=0, chapter=3, sections=[]),
        dict(lesson=1, chapter=4, sections=["4.2", "4.3"]),
        dict(lesson=2, chapter=4, sections=["4.4", "4.5", "4.6"]),
        dict(lesson=3, chapter=5, sections=["5.1", "5.2"]),
        dict(lesson=4, chapter=7, sections=["7.1", "7.2", "7.3"]),
    ]
    lead = data["chinese_requirements_lead"]
    assert (lead["isbn"], lead["publication_month"], lead["publisher_page_count"]) == ("978-7-04-060873-1", "2023-07", 64)
    assert lead["inspection"] == "publisher-metadata-only" and lead["primary_body_obtained"] is False
    assert lead["body_sha256"] is None and lead["required_units"] is None


if __name__ == "__main__":
    check_university_physics()
    print("University physics reference scope checked without a national coverage denominator.")
