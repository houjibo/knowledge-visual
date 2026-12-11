"""Reconcile the HS25 required mathematics course table with the canonical maps."""

import json
from collections import Counter
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "docs/assessments/high-math-required-scope-hs25-2026-12-12.json"
MAPS = ROOT / "docs/plans/curriculum-crosswalks"
# Table 1 gives unit counts and periods. The academic columns are read separately.
THEMES = (
    ("主题一", 4, 18, 3, 18, 18),
    ("主题二", 4, 52, 3, 24, 24),
    ("主题三", 3, 42, 4, 29, 30),
    ("主题四", 2, 20, 3, 33, 33),
    ("主题五", 1, 6, 1, 35, 35),
)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def mapped_pages(locator):
    match = re.search(r"印刷页\s*(\d+)(?:[—–-](\d+))?", locator)
    assert match, f"Missing printed page: {locator}"
    return int(match[1]), int(match[2] or match[1])


def check_required_scope(index=None, maps=MAPS):
    scope = read_json(INDEX) if index is None else index
    source = scope["source"]
    assert len(scope["themes"]) == len(THEMES), "Required themes"
    assert scope["credits"] == 8 and scope["flexible_periods"] == 6
    assert sum(theme["suggested_periods"] for theme in scope["themes"]) + scope["flexible_periods"] == scope["suggested_periods"] == 144
    assert source["required_table_printed_pages"] == [13, 14]
    assert [source[k] for k in ("first_selective_required_printed_page", "first_elective_printed_page", "first_quality_printed_page")] == [35, 50, 72]

    def load_map(filename, dimension):
        assert filename == Path(filename).name and filename.endswith(".json"), filename
        data = read_json(maps / filename)
        assert data["dimension"] == dimension and data["baseline_status"] == "current", filename
        assert data["source_url"] == source["listing_url"] and data["source_sha256"] == source["sha256"], filename
        assert data["source_version"] == source["title"], filename
        return data

    content_maps = set()
    academic_maps = set()
    audited_paragraphs = set()
    content = {"mandatory": Counter(), "optional": Counter()}
    academic = Counter()
    for idx, (theme, spec) in enumerate(zip(scope["themes"], THEMES), 1):
        label, units, periods, paragraphs, page, emphasis = spec
        assert theme["number"] == idx and len(theme["units"]) == units, label
        assert theme["suggested_periods"] == periods
        assert theme["performance_printed_page"] == page and theme["competency_emphasis_printed_page"] == emphasis
        assert len(theme["performance_paragraphs"]) == paragraphs, f"{label} performance paragraphs"
        for order, unit in enumerate(theme["units"], 1):
            name = unit["map"]
            assert name not in content_maps, f"Duplicate unit: {name}"
            content_maps.add(name)
            data = load_map(name, "content-requirement")
            assert data["id"] == unit["map_id"] and len(data["requirements"]) == unit["content_units"], name
            prefix = f"／{label}／{order}." if units > 1 else f"／{label}／内容要求／"
            stars = []
            spans = []
            for row in data["requirements"]:
                locator = row["source_locator"]
                assert prefix in locator and (units == 1 or f"{order}.{unit['title']}／" in locator), locator
                marked = "*" in locator or "★" in locator
                expected = "optional" if marked else "mandatory"
                assert row.get("course_requirement") == expected, row["id"]
                content[expected][row["status"]] += 1
                if marked:
                    stars.append(row["id"])
                spans.append(mapped_pages(locator))
            assert stars == unit["starred_requirement_ids"], f"Starred options: {name}"
            assert unit["content_printed_pages"] == [min(start for start, _ in spans), max(end for _, end in spans)], name

        for position, paragraph in enumerate(theme["performance_paragraphs"], 1):
            assert paragraph["paragraph"] == position and paragraph["focus"], label
            audit = paragraph["material_audit"]
            if audit is None:
                academic["awaiting_review"] += 1
                continue
            data = load_map(audit["map"], "academic-requirement")
            assert data["companion_map"] in content_maps, audit["map"]
            rows = [row for row in data["requirements"] if row["id"] == audit["requirement_id"]]
            assert len(rows) == 1 and rows[0]["id"] not in audited_paragraphs, audit
            row = rows[0]
            locator = row["source_locator"]
            assert f"／{label}／学业要求" in locator and mapped_pages(locator) == (page, page), locator
            assert f"第{position}个" in locator or (position == 1 and "首段" in locator), locator
            academic_maps.add(audit["map"])
            audited_paragraphs.add(row["id"])
            academic[row["status"]] += 1
    assert sum(content["mandatory"].values()) == 89 and sum(content["optional"].values()) == 4
    for path in maps.glob("high-math-*-hs25-academic.json"):
        data = read_json(path)
        if data.get("companion_map") in content_maps:
            assert path.name in academic_maps and all(r["id"] in audited_paragraphs for r in data["requirements"]), path.name
    return content, academic


if __name__ == "__main__":
    counts, academic = check_required_scope()
    for kind, summary in counts.items():
        print(f"{kind}: {dict(summary)}")
    print(f"performance: {dict(academic)}")
