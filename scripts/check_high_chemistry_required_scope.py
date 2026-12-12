"""Check required chemistry source units and their linked material statuses."""

from collections import Counter
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "docs/assessments/high-chemistry-required-scope-hs25-2026-12-12.json"
MAPS = ROOT / "docs/plans/curriculum-crosswalks"
CONTENT_PAGES = (
    (11, 12, 12, 12, 12),
    ((14, 15), 15, 15, 15, 15, 15, (15, 16)),
    (18, 18, 18, (18, 19), 19),
    (21, 21, 21, 21),
    ((23, 24), 24, 24, 24, 24),
)
HISTORY_CONTENT_PAGES = (
    (11, 12, 12, 12, 12),
    (14, 15, 15, 15, 15, 15, 15),
    (18, 18, 18, (18, 19), 19),
    (21, 21, (21, 22), 22),
    ((23, 24), 24, 24, 24, 24),
)
ACADEMIC_PAGES = ((14,) * 5, (17,) * 6, (20, 20, 20, 20, 21, 21), (23,) * 5, (26, 26, 26, 26, 27, 27, 27))
HISTORY_ACADEMIC_PAGES = ((14,) * 5, (17,) * 6, (20, 20, 21, 21, 21, 21), (23,) * 4, (26, 26, (26, 27), 27, 27, 27, 27))


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def span(value):
    return [value] if isinstance(value, int) else list(value)


def check_required_chemistry(index=None, maps=MAPS):
    data = read(INDEX) if index is None else index
    source, history = data["source"], data["comparison_source"]
    assert (source["pdf_pages"], history["pdf_pages"]) == (108, 113)
    assert (source["printed_to_pdf_offset"], history["printed_to_pdf_offset"]) == (3, 8)
    assert (source["sha256"], history["sha256"]) == (
        "f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f",
        "589b296ef47fb3b221a08e616dcb8f19546ed9cf770bd5b5b991ba1d2008274f",
    )
    assert data["section_starts"] == dict(required=11, selective_required=27, elective=51, quality=62, experiments=104)
    structure = data["course_structure"]
    assert [structure[key] for key in ("required_credits", "required_themes", "selective_required_credits", "selective_required_modules", "selective_credits_per_module", "elective_maximum_credits")] == [4, 5, 6, 3, 2, 4]
    assert data["totals"] == dict(content=26, academic=29, comparison_content=26, comparison_academic=28, required_experiments=9, selective_required_experiments=9)
    assert len(data["themes"]) == 5
    content, academic = Counter(), Counter()
    filenames = set()

    def audit(filename, dimension, theme, rows, totals):
        if filename is None:
            totals["unreviewed"] += len(rows)
            return
        assert filename == Path(filename).name and filename not in filenames, filename
        filenames.add(filename)
        mapping = read(maps / filename)
        assert mapping["dimension"] == dimension and mapping["baseline_status"] == "current"
        assert mapping["source_url"] == source["public_copy_url"] and mapping["source_version"] == source["title"]
        assert mapping["source_sha256"] == source["sha256"] and mapping["comparison_source_sha256"] == history["sha256"]
        assert len(mapping["requirements"]) == len(rows), filename
        for mapped, row in zip(mapping["requirements"], rows):
            assert mapped["source_number"] == row["number"] and mapped["course_requirement"] == "mandatory"
            locator = mapped["source_locator"]
            expected = (f"主题{theme}／{row['number']}，" if dimension == "content-requirement"
                        else f"主题{theme}的学业要求／第{row['number']}条，")
            assert "（一）必修课程／" + expected in locator, locator
            match = re.search(r"印刷页\s*(\d+)(?:[–—-](\d+))?", locator)
            assert match and [int(n) for n in match.groups() if n] == row["printed_pages"], locator
            totals[mapped["status"]] += 1

    for number, theme in enumerate(data["themes"], 1):
        assert theme["number"] == number and theme["title"].strip()
        rows = theme["content_requirements"]
        pages, old_pages = CONTENT_PAGES[number - 1], HISTORY_CONTENT_PAGES[number - 1]
        assert len(rows) == len(pages)
        for index, (row, page, old_page) in enumerate(zip(rows, pages, old_pages), 1):
            assert row["number"] == f"{number}.{index}" and row["focus"].strip()
            assert row["printed_pages"] == span(page) and row["comparison_printed_pages"] == span(old_page), row
        audit(theme["content_map"], "content-requirement", number, rows, content)
        rows, old_rows = theme["academic_requirements"], theme["comparison_academic_requirements"]
        pages, old_pages = ACADEMIC_PAGES[number - 1], HISTORY_ACADEMIC_PAGES[number - 1]
        assert len(rows) == len(pages) and len(old_rows) == len(old_pages)
        for index, (row, page) in enumerate(zip(rows, pages), 1):
            assert row["number"] == index and row["printed_pages"] == span(page) and row["focus"].strip()
        for index, (row, page) in enumerate(zip(old_rows, old_pages), 1):
            assert row == dict(number=index, printed_pages=span(page)), row
        audit(theme["academic_map"], "academic-requirement", number, rows, academic)

    experiments = data["student_experiments"]
    assert (experiments["appendix_printed_page"], experiments["comparison_appendix_printed_page"]) == (104, 105)
    for category, pages in (("required", (12, 15, 15, 16, 19, 19, 19, 21, 21)), ("selective_required", (28, 28, 31, 34, 34, 39, 47, 47, 49))):
        rows = experiments[category]
        assert len(rows) == len(pages)
        for number, (row, page) in enumerate(zip(rows, pages), 1):
            assert row["number"] == number and row["printed_page"] == page and row["focus"].strip()
    quality = data["quality"]
    assert (quality["graduation_level"], quality["graded_exam_upper_level"], quality["application_printed_page"]) == (2, 4, 66)
    assert quality["levels"] == [dict(level=i, entries=[dict(number=f"{i}-{j}") for j in range(1, 5)]) for i in range(1, 5)]
    return content, academic


if __name__ == "__main__":
    print("HS25 chemistry required content and academic items", *check_required_chemistry())
