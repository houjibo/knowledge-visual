"""Validate the bounded MIT 8.01SC lesson-to-page material crosswalk."""

from collections import Counter
import hashlib
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
SOURCE_INVENTORY = "docs/assessments/university-physics-source-scope-mit-2026-12-12.json"
SOURCE_URL = "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/pages/syllabus/"
SOURCE_SHA256 = "f13b912a3cb4d8bc49b3180c061ac3d81424be1418fd4f0cd3234ba505335228"
SELECTED_PAGES = ["physics/uni/mechanics.html", "physics/uni/02-rigid-body.html"]
STATES = ("verified", "partial", "missing", "unmapped", "not-applicable")
EXPECTED_COUNTS = {"verified": 0, "partial": 26, "missing": 0, "unmapped": 11, "not-applicable": 0}


def _local_file(root: Path, value: str) -> Path:
    assert isinstance(value, str) and value, "evidence path must be nonempty"
    path = Path(value)
    assert not path.is_absolute() and ".." not in path.parts, f"unsafe evidence path: {value}"
    target = root / path
    assert target.is_file() and target.resolve().is_relative_to(root.resolve()), f"missing/outside evidence: {value}"
    return target


def _counts(rows: list[dict]) -> dict:
    counts = Counter(row["status"] for row in rows)
    return {state: counts[state] for state in STATES}


def check_university_physics_course_map(path: Path, data: dict, root: Path = ROOT) -> None:
    assert data.get("schema_version") == 1, f"{path}: schema version must be 1"
    assert data.get("id") == "UNI-P-MIT-801SC-LESSONS", f"{path}: unexpected map ID"
    assert data.get("dimension") == "reference-course-evidence", f"{path}: unexpected map dimension"
    assert data.get("baseline_status") == "current", f"{path}: map must be current"
    assert data.get("source_version") and "Fall 2016" in data["source_version"], f"{path}: source version missing"
    assert data.get("source_url") == SOURCE_URL and data.get("source_sha256") == SOURCE_SHA256, "MIT syllabus identity changed"
    assert data.get("knowledge_unit") == "MIT-8.01SC-syllabus-lessons-1-37", "course scope changed"
    assert data.get("counting_unit") == "representative-course lesson locator; not a national requirement", "counting unit changed"
    assert data.get("navigation_namespaces") == ["physics/uni"], "navigation scope changed"
    assert data.get("selected_site_material") == SELECTED_PAGES, "selected page scope changed"
    assert data.get("additive_to_content_requirements") is False, "reference lessons are not national requirements"
    assert data.get("coverage_percentage") is None and data.get("national_coverage_ratio") is None, "unsupported coverage ratio"
    assert data.get("global_stage_mapping_complete") is False and data.get("attainment_claim") is False, "unsupported global or learner claim"

    limits = data.get("review_limits", {})
    assert limits == {
        "all_video_bodies_reviewed": False,
        "all_textbook_chapter_bodies_reviewed": False,
        "other_site_pages_reviewed": False,
        "domestic_program_alignment": "pending primary source and program scope",
        "lesson_title_is_course_requirement": False,
    }, "review boundary changed"

    inventory_path = _local_file(root, data.get("source_inventory"))
    assert data["source_inventory"] == SOURCE_INVENTORY, "source inventory path changed"
    inventory_bytes = inventory_path.read_bytes()
    assert hashlib.sha256(inventory_bytes).hexdigest() == data.get("source_inventory_sha256"), "source inventory fingerprint changed"
    inventory = json.loads(inventory_bytes)
    assert inventory.get("source_id") == "UNI-P-MIT-801SC", "source inventory identity changed"
    syllabus = next((item for item in inventory.get("source_files", []) if item.get("kind") == "syllabus"), None)
    assert syllabus and syllabus.get("url") == SOURCE_URL and syllabus.get("sha256") == SOURCE_SHA256, "pinned MIT source changed"

    expected = []
    for week in inventory.get("weeks", []):
        for lesson in week.get("lessons", []):
            expected.append({
                "source_key": f"UNI-P-MIT-801SC-L{lesson['number']:02d}",
                "week": week["number"],
                "week_topic_zh": week["topic_zh"],
                "lesson": lesson["number"],
                "topic_zh": lesson["topic_zh"],
                "source_url": lesson["url"],
            })
    assert len(expected) == 37, "MIT syllabus lesson count changed; re-audit denominator"
    rows = data.get("lesson_audits")
    assert isinstance(rows, list) and len(rows) == 37, "lesson omission or duplicate"
    by_key = {row.get("source_key"): row for row in rows}
    assert len(by_key) == len(rows) and list(by_key) == [row["source_key"] for row in expected], "lesson IDs/order drifted"

    selected_set = set(SELECTED_PAGES)
    direct_paths = set()
    for wanted, row in zip(expected, rows):
        for field, value in wanted.items():
            assert row.get(field) == value, f"{wanted['source_key']}: source locator drifted for {field}"
        assert row.get("status") in {"partial", "unmapped"}, f"{wanted['source_key']}: unsupported status"
        assert row.get("attainment_claim") is False and row.get("inferred_from_children") is False, wanted["source_key"]
        assert row.get("scope_review_kind") == "selected-visible-page-only", wanted["source_key"]
        assert all(isinstance(row.get(field), str) and row[field].strip()
                   for field in ("observed", "gap", "next_step")), f"{wanted['source_key']}: incomplete review"
        evidence = row.get("evidence")
        assert isinstance(evidence, list) and len(evidence) == len(set(evidence)), f"{wanted['source_key']}: invalid evidence list"
        related = row.get("related_material")
        assert isinstance(related, list), f"{wanted['source_key']}: missing material boundary"
        if row["status"] == "partial":
            assert row.get("evidence_kind") == "visible-finite-material", wanted["source_key"]
            assert any(item in selected_set for item in evidence), f"{wanted['source_key']}: no selected learning page"
            assert any(item.endswith(".html") and item in selected_set for item in evidence), f"{wanted['source_key']}: no learner-visible page"
            assert not related, f"{wanted['source_key']}: partial row must keep direct evidence separate"
        else:
            assert row.get("evidence_kind") == "no-direct-material-in-reviewed-scope", wanted["source_key"]
            assert evidence == [], f"{wanted['source_key']}: unmapped row has direct evidence"
            assert [item.get("path") for item in related] == SELECTED_PAGES, f"{wanted['source_key']}: reviewed page boundary missing"
            assert all(item.get("boundary") for item in related), wanted["source_key"]
        for item in evidence:
            _local_file(root, item)
            direct_paths.add(item)
        for item in related:
            _local_file(root, item["path"])
            assert item["path"] in selected_set, f"{wanted['source_key']}: page outside reviewed scope"

    assert data.get("lesson_audit_counts") == EXPECTED_COUNTS, "lesson status totals drifted; re-audit the source and update plan"
    assert _counts(rows) == EXPECTED_COUNTS, "lesson status count mismatch"
    snapshot = data.get("evidence_snapshot", {})
    assert re.fullmatch(r"[0-9a-f]{40}", snapshot.get("source_revision", "")), "missing pinned material revision"
    hashes = snapshot.get("path_sha256")
    expected_paths = direct_paths | selected_set
    assert isinstance(hashes, dict) and set(hashes) == expected_paths, "evidence snapshot does not match reviewed materials"
    for name, checksum in hashes.items():
        assert re.fullmatch(r"[0-9a-f]{64}", checksum or ""), f"invalid SHA-256: {name}"
        actual = hashlib.sha256(_local_file(root, name).read_bytes()).hexdigest()
        assert actual == checksum, f"learning material changed; re-audit {name}"


if __name__ == "__main__":
    map_path = ROOT / "docs/plans/curriculum-crosswalks/university-physics-mit-801sc-lessons.json"
    data = json.loads(map_path.read_text(encoding="utf-8"))
    check_university_physics_course_map(map_path, data)
    print("MIT 8.01SC university physics map: 37 lessons, 26 partial, 11 unmapped; no coverage claim")
