"""Check HS25 physics page locators and derive audited coverage from the maps."""

import json
from collections import Counter
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "docs/assessments/high-physics-required-scope-hs25-2026-12-12.json"
MAPS = ROOT / "docs/plans/curriculum-crosswalks"
# Numbered clauses in the required courses, by module and topic. Examples may
# continue overleaf without extending the printed span of the clause itself.
CONTENT_PAGES = (
    ((10, 10, 11, 11), (11, 11, 12, 12)),
    ((13, (13, 14), 14, 14), (14, 14, 14, 14, 15), (15, 15, 15)),
    ((17, 17, 17, 17, 18, 18), (18, 18, 18, 18, (18, 19), 19),
     (19, 19, 19, 19, 19, 20), (20, 20, 20, 20)),
)
ACADEMIC_PAGES = (((12, 13), 13, 13, 13), (16, 16, (16, 17), 17), (22, 22, 22, 22))


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def page_span(pages):
    return [pages] if isinstance(pages, int) else list(pages)


def check_required_physics(index=None, maps=MAPS):
    data = read(INDEX) if index is None else index
    source = data["source"]
    history = data["comparison_source"]
    assert (source["pdf_pages"], history["pdf_pages"]) == (74, 98)
    assert (source["printed_to_pdf_offset"], history["printed_to_pdf_offset"]) == (3, 9)
    assert data["section_starts"] == dict(required=10, selective_required=23, elective=35, experiments=41, quality=43)
    categories = data["course_structure"]
    assert [categories[key] for key in ("required_modules", "selective_required_modules", "elective_modules")] == [3, 3, 3]
    assert categories["credits_per_module"] == 2 and categories["credits_by_category"] == [6, 6, 6]
    assert len(data["modules"]) == len(CONTENT_PAGES)
    content, academic = Counter(), Counter()
    filenames = set()

    def audit(filename, dimension, module_number, rows, locator_key, totals):
        if filename is None:
            totals["unreviewed"] += len(rows)
            return
        assert filename == Path(filename).name and filename not in filenames, filename
        filenames.add(filename)
        mapping = read(maps / filename)
        assert mapping["dimension"] == dimension and mapping["baseline_status"] == "current", filename
        assert mapping["source_url"] == source["public_copy_url"] and mapping["source_version"] == source["title"], filename
        assert mapping["source_sha256"] == source["sha256"] and mapping["comparison_source_sha256"] == history["sha256"], filename
        assert len(mapping["requirements"]) == len(rows), filename
        for mapped, row in zip(mapping["requirements"], rows):
            assert mapped[locator_key] == row["number" if locator_key == "source_number" else "paragraph"], mapped["id"]
            locator = mapped["source_locator"]
            expected = (f"必修{module_number}／{row['number']}，" if locator_key == "source_number"
                        else f"必修{module_number}的学业要求／第{row['paragraph']}个未编号自然段")
            assert "（一）必修课程／" + expected in locator, locator
            match = re.search(r"印刷页\s*(\d+)(?:[–—-](\d+))?", locator)
            assert match and [int(n) for n in match.groups() if n] == row["printed_pages"], mapped["source_locator"]
            assert mapped["course_requirement"] == "mandatory"
            totals[mapped["status"]] += 1

    for m, (module, topics) in enumerate(zip(data["modules"], CONTENT_PAGES), 1):
        assert module["number"] == m and module["credits"] == 2 and len(module["topics"]) == len(topics)
        for n, (topic, pages) in enumerate(zip(module["topics"], topics), 1):
            assert topic["number"] == f"{m}.{n}" and len(topic["requirements"]) == len(pages)
            for i, (row, p) in enumerate(zip(topic["requirements"], pages), 1):
                assert row["number"] == f"{m}.{n}.{i}" and row["printed_pages"] == page_span(p), row
                assert row["focus"].strip()
            audit(topic["content_map"], "content-requirement", m, topic["requirements"], "source_number", content)
        rows = module["academic_paragraphs"]
        assert len(rows) == len(ACADEMIC_PAGES[m - 1])
        for i, (row, p) in enumerate(zip(rows, ACADEMIC_PAGES[m - 1]), 1):
            assert row["paragraph"] == i and row["printed_pages"] == page_span(p) and row["focus"].strip(), row
        audit(module["academic_map"], "academic-requirement", m, rows, "paragraph", academic)

    for category, sizes in (("required", (4, 3, 5)), ("selective_required", (4, 3, 2))):
        rows = data["student_experiments"][category]
        modules = [module for module, size in enumerate(sizes, 1) for _ in range(size)]
        assert len(rows) == len(modules), category
        for i, (row, module) in enumerate(zip(rows, modules), 1):
            page = 41 if category == "required" and module == 1 else 42
            assert row["number"] == i and row["module"] == module and row["printed_page"] == page, row
            assert row["focus"].strip()
    quality = data["quality"]
    assert (quality["graduation_level"], quality["graded_exam_upper_level"], quality["application_printed_page"]) == (1, 3, 45)
    assert len(quality["levels"]) == 3
    for i, (level, pages) in enumerate(zip(quality["levels"], ((44, 44), (44, (44, 45)), (45, 45))), 1):
        assert level["level"] == i and len(level["entries"]) == 2
        for j, (row, p) in enumerate(zip(level["entries"], pages), 1):
            assert row == {"number": f"{i}.{j}", "printed_pages": page_span(p)}, row
    return content, academic


if __name__ == "__main__":
    print("HS25 physics required content and academic paragraphs", *check_required_physics())
