"""Check the separately scoped HS25 information technology quality descriptors."""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QUALITY = ROOT / "docs/assessments/high-information-technology-quality-hs25-2026-12-20.json"
SOURCE_SHA256 = "bcbc9c5d7e07b1941c52fd8280ea194fbf4d923700c2ddcd36906ebd9c453d73"
STATUSES = {"verified", "partial", "missing", "unmapped", "not-applicable"}


def check(data, root=ROOT):
    assert data["schema_version"] == 1 and data["id"] == "HS25-IT-QUALITY"
    assert data["source"]["source_sha256"] == SOURCE_SHA256
    academic = json.loads((root / "docs/plans/curriculum-crosswalks/high-information-technology-hs25-academic.json").read_text())
    content = json.loads((root / "docs/plans/curriculum-crosswalks/high-information-technology-hs25.json").read_text())
    for companion in (academic, content):
        for key in ("source_url", "source_version", "source_sha256"):
            assert data["source"][key] == companion[key], f"source mismatch: {key}"
    assert len(academic["requirements"]) == 2 and len(content["requirements"]) == 15
    rows = data["descriptors"]
    assert len(rows) == 12
    assert [(r["level"], r["id"]) for r in rows] == [
        (level, f"HS25-IT-QUALITY-{level}-{number}")
        for level in range(1, 4) for number in range(1, 5)
    ], "quality descriptors must preserve the source order and levels"
    counts = Counter()
    for row in rows:
        assert all(row.get(k) for k in ("source_locator", "objective", "gap", "next_step"))
        status = row["status"]
        assert status in STATUSES
        counts[status] += 1
        evidence = row["evidence"]
        assert isinstance(evidence, list) and len(evidence) == len(set(evidence))
        if status in {"partial", "verified"}:
            assert any(p.endswith(".html") for p in evidence)
        if status == "verified":
            assert any(p.startswith("tests/") for p in evidence)
        if status == "missing":
            assert not evidence
        for name in evidence:
            path = Path(name)
            assert not path.is_absolute() and ".." not in path.parts and (root / path).is_file(), name
    assert data["summary"] == {status: counts[status] for status in STATUSES}
    return counts


if __name__ == "__main__":
    counts = check(json.loads(QUALITY.read_text(encoding="utf-8")))
    print(f"HS25 information technology quality: 12 descriptors, {counts['partial']} partial, {counts['unmapped']} unmapped")
