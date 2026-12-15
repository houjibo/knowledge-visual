"""Validate non-additive reference-topic audits, separately from national requirements."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import re

STATES = {"verified", "partial", "missing", "unmapped", "not-applicable"}
CHILDREN = {1: "a", 2: "ab", 4: "a", 6: "a", 7: "a", 8: "a", 9: "ab", 11: "abc",
            12: "ab", 13: "ab", 14: "ab", 15: "ab", 16: "abc", 19: "a", 20: "abc"}
SOURCE_REFERENCES = {"1": ["FPL-Types"], "3": ["FPL-OOP"],
                     "8": ["MSF-Discrete"], "9": ["MSF-Discrete"], "10": ["MSF-Discrete"],
                     "17": ["SEC-Crypto"], "18": ["PDC-Algorithms", "FPL-Parallel"],
                     "19": ["SEC-Crypto"], "19.a": ["SEP-Sustainability"],
                     "20": ["AL-Models", "AR-Quantum"]}
BODY_SHA = "6b71955295429acd6374dcad6f19db163ca717df2ebe564c2e1b34d41cb607cb"
MODEL_SHA = "c51b590a2a6e6d9822e22d29f368f3eed9584c286721861235f88b5ed5e6e56b"
BODY_URL = "https://csed.acm.org/wp-content/uploads/2024/04/3.1-Body-of-Knowledge-1.pdf"
MODEL_URL = "https://csed.acm.org/wp-content/uploads/2024/04/1.3-Introduction-to-Knowledge-Model.pdf"


def check_reference_registry(paths: list[Path]) -> None:
    """A current source unit is shared across navigation, not copied into each."""
    seen = {}
    for path in paths:
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("dimension") != "reference-topic-evidence" or data.get("baseline_status") != "current":
            continue
        key = (data.get("source_sha256"), data.get("knowledge_unit"))
        assert key not in seen, f"duplicate current reference source unit: {seen.get(key)} and {path}"
        seen[key] = path


def local_file(root: Path, value: str) -> Path:
    assert isinstance(value, str) and value, "evidence path must be nonempty"
    path = Path(value)
    assert not path.is_absolute() and ".." not in path.parts, f"unsafe evidence: {value}"
    target = root / path
    assert target.is_file() and target.resolve().is_relative_to(root.resolve()), f"missing/outside evidence: {value}"
    return target


def source_tree(ledger: dict) -> tuple[dict, dict]:
    assert ledger.get("knowledge_unit") == "AL-Foundational", "unexpected knowledge unit"
    assert ledger.get("source_sha256") == BODY_SHA and ledger.get("structure_sha256") == MODEL_SHA, "source fingerprint changed"
    assert ledger.get("source_url") == BODY_URL and ledger.get("structure_url") == MODEL_URL, "official source locator changed"
    assert ledger.get("coverage_aggregation_allowed") is False, "source tree is not a coverage denominator"
    expected = {f"AL-Foundational:{n}": None for n in range(1, 23)}
    expected.update({f"AL-Foundational:{n}.{c}": f"AL-Foundational:{n}" for n, cs in CHILDREN.items() for c in cs})
    rows = ledger.get("topic_nodes", [])
    nodes = {r["source_key"]: r for r in rows}
    assert len(rows) == len(nodes) == 49 and set(nodes) == set(expected), "source topic omission or duplicate"
    for key, row in nodes.items():
        number = int(key.split(":")[1].split(".")[0])
        tier = "cs-core" if number <= 13 else "ka-core" if number <= 16 else "non-core"
        assert row.get("tier") == tier and row.get("parent_key") == expected[key], f"source tier/parent drift: {key}"
        assert row.get("source_path") == key.split(":", 1)[1], f"source path drift: {key}"
        assert row.get("see_also") == SOURCE_REFERENCES.get(row["source_path"], []), f"source cross-reference drift: {key}"
        assert set(row.get("children", [])) == {k for k, parent in expected.items() if parent == key}, f"source children drift: {key}"
        assert len(row["children"]) == len(set(row["children"])), f"duplicate source child: {key}"
        assert row.get("printed_page") == row.get("pdf_page") == (26 if number <= 9 else 27), key
        assert row.get("coverage_status") is None, f"source tree must remain uncredited: {key}"
    assert ledger.get("source_tree_counts_only") == {
        "top_level_topics": 22, "subordinate_topics": 27, "all_topic_nodes": 49,
        "by_tier_nodes": {"cs-core": 29, "ka-core": 10, "non-core": 10}}, "source organization counts drifted"
    outcomes = {}
    for row in ledger.get("illustrative_learning_outcomes", []):
        assert row.get("prescriptive") is False, "illustrative outcome cannot be mandatory"
        number = int(row["locator"].rsplit("/", 1)[1])
        tier = "cs-core" if number <= 7 else "ka-core" if number == 8 else "non-core"
        assert row.get("tier") == tier and row.get("printed_page") == (27 if number <= 3 else 28), "illustrative tier/page drift"
        for item in [row, *row.get("subitems", [])]:
            key = item["locator"]
            assert key not in outcomes, "duplicate illustrative outcome"
            if item is not row:
                assert key.startswith(row["locator"] + "."), "illustrative child assigned to wrong parent"
            outcomes[key] = {"parent_key": None if item is row else row["locator"]}
    expected_outcomes = {f"AL-Foundational/illustrative-outcomes/{i}" for i in range(1, 10)}
    expected_outcomes |= {f"AL-Foundational/illustrative-outcomes/{i}.{c}" for i in (1, 8) for c in "ab"}
    assert set(outcomes) == expected_outcomes, "illustrative outcome scope changed"
    contexts = ledger.get("core_table_links", [])
    known = {"1": (257, None), "5": (257, ["explain", "apply"]), "6": (257, ["explain", "apply"]),
             "11.a": (257, ["apply"]), "11.b": (257, ["apply"]), "11.c": (258, ["apply"]), "13.a": (258, ["apply"])}
    assert len(contexts) == len(known) and len({r["source_key"] for r in contexts}) == len(known), "selected skill source scope changed"
    assert {r["source_key"] for r in contexts} == {"AL-Foundational:" + k for k in known}, "selected skill source locator changed"
    for context in contexts:
        page, skill = known[context["source_key"].split(":", 1)[1]]
        assert (context.get("table_page"), context.get("skill")) == (page, skill), "source skill row guessed or changed"
    cautions = ledger.get("source_cautions", [])
    assert len(cautions) == 2 and {r["source_key"] for r in cautions} == {"AL-Foundational:11.c", "AL-Foundational:14.b"}, "source caution scope changed"
    assert all(isinstance(r.get("note"), str) and r["note"].strip() for r in cautions), "source caution text missing"
    return nodes, outcomes


def count_states(rows: list[dict]) -> dict:
    counts = Counter(row["status"] for row in rows)
    return {state: counts[state] for state in STATES}


def audit_rows(root: Path, rows: list[dict], expected: dict, *, outcome: bool) -> dict:
    assert isinstance(rows, list), "audits must be a list"
    by_key = {r["source_key"]: r for r in rows}
    assert len(by_key) == len(rows) and set(by_key) == set(expected), "audit source omission or duplicate"
    for key, row in by_key.items():
        state = row.get("status")
        assert state in STATES and all(isinstance(row.get(k), str) and row[k].strip() for k in ("observed", "gap", "next_step")), f"incomplete audit: {key}"
        assert row.get("attainment_claim") is False, "material audit is not learning attainment"
        assert row.get("inferred_from_children") is False, "parent status must not be inferred"
        if outcome:
            assert row.get("prescriptive") is False, "illustrative outcome cannot be mandatory"
        evidence = row.get("evidence")
        assert isinstance(evidence, list) and len(evidence) == len(set(evidence)), f"invalid evidence: {key}"
        for path in evidence:
            local_file(root, path)
        related = row.get("related_material")
        assert isinstance(related, list), f"missing related-material boundary: {key}"
        for item in related:
            local_file(root, item["path"])
            assert item.get("boundary"), "related material needs an explicit limitation"
        if state in {"partial", "verified"}:
            assert any(path.endswith(".html") for path in evidence), f"no learner-visible page: {key}"
            assert row.get("evidence_kind") == "visible-finite-material", "internal implementation is not teaching evidence"
        elif state in {"unmapped", "missing"}:
            assert not evidence, f"unmapped/missing must not have direct coverage evidence: {key}"
        if state == "verified":
            assert any(path.startswith("tests/") for path in evidence), f"no interaction test: {key}"
            local_file(root, row.get("full_scope_review"))
            children = [k for k, v in expected.items() if v.get("parent_key") == key]
            assert all(by_key[c]["status"] == "verified" for c in children), f"unverified child scope: {key}"
        if state in {"missing", "not-applicable"}:
            local_file(root, row.get("scope_review"))
            assert row.get("scope_reason"), "absence or exception needs an independently reviewed scope"
            children = [k for k, v in expected.items() if v.get("parent_key") == key]
            allowed = {"missing", "not-applicable"} if state == "missing" else {"not-applicable"}
            assert all(by_key[c]["status"] in allowed for c in children), f"child contradicts absence/exception: {key}"
        topics = row.get("related_topic_keys", [])
        if outcome:
            assert isinstance(topics, list) and len(topics) == len(set(topics)), "duplicate illustrative/topic association"
    return by_key


def check_reference_topic_map(path: Path, data: dict, root: Path) -> None:
    if data.get("knowledge_unit") in {"AL-Strategies", "AL-Complexity"}:
        # Keep the original Foundational contract and its source-tree import independent.
        from check_analysis_topic_evidence import check_analysis_topic_map
        check_analysis_topic_map(path, data, root)
        return
    assert data.get("dimension") == "reference-topic-evidence", "reference audit dimension changed"
    assert data.get("knowledge_unit") == "AL-Foundational", "reference scope changed"
    assert data.get("additive_to_content_requirements") is False, "reference topics are non-additive"
    assert data.get("coverage_percentage") is None and data.get("global_stage_mapping_complete") is False, "unsupported global coverage"
    assert data.get("counting_unit") == "source-locator-audit-record", "topic counts are not requirements"
    namespaces = data.get("navigation_namespaces")
    assert isinstance(namespaces, list) and set(namespaces) == {"computer", "ai"} and len(namespaces) == 2, "shared navigation source duplicated/omitted"
    ledger = json.loads(local_file(root, data.get("source_tree")).read_text())
    nodes, outcomes = source_tree(ledger)
    assert data.get("source_sha256") == ledger["source_sha256"] and data.get("source_url") == ledger["source_url"], "reference source mismatch"
    topics = audit_rows(root, data.get("topic_audits"), nodes, outcome=False)
    results = audit_rows(root, data.get("illustrative_outcome_audits"), outcomes, outcome=True)
    assert data.get("topic_audit_counts") == count_states(list(topics.values())), "topic audit count mismatch"
    assert data.get("illustrative_outcome_audit_counts") == count_states(list(results.values())), "outcome audit count mismatch"
    for row in results.values():
        assert all(key in nodes for key in row["related_topic_keys"]), "outcome points outside this topic source tree"
    links = data.get("recommended_skill_contexts")
    assert isinstance(links, list) and len(links) == len(ledger["core_table_links"]), "selected skill row scope changed"
    for actual, source in zip(links, ledger["core_table_links"]):
        assert actual.get("source_context") == source, "skill guessed or source row context changed"
        assert actual.get("attained_skills") == [] and actual.get("attainment_claim") is False, "recommended skill is not attainment"
    assert data.get("skill_scope") == "selected-source-row-contexts-only", "not a full skill-table audit"
    assert data.get("source_cautions") == ledger["source_cautions"], "source caution omitted or silently corrected"
    cautions = {x["source_key"] for x in data["source_cautions"]}
    for key in cautions:
        if topics[key]["status"] == "verified":
            local_file(root, topics[key].get("source_caution_resolution"))
    snapshot = data.get("evidence_snapshot", {})
    assert re.fullmatch(r"[0-9a-f]{40}", snapshot.get("source_revision", "")), "missing evidence revision"
    hashes = snapshot.get("path_sha256")
    assert isinstance(hashes, dict) and hashes, "missing observed source hashes"
    for name, checksum in hashes.items():
        if hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() != checksum:
            from check_computer_count_rebinding import check_rebound_material
            check_rebound_material(root, name, checksum)
    direct_paths = {p for r in [*topics.values(), *results.values()] for p in r["evidence"]}
    assert direct_paths <= set(hashes), "direct learning material not bound to audited source bytes"
    local_file(root, snapshot.get("report"))
    browser_files = snapshot.get("browser_test_files")
    assert isinstance(browser_files, list) and len(browser_files) == len(set(browser_files)), "duplicate browser evidence scope"
    assert set(browser_files) == {p for p in hashes if p.startswith("tests/browser/")}, "browser evidence scope mismatch"
    assert type(snapshot.get("browser_passed")) is int and snapshot["browser_passed"] > 0, "missing browser result"
    assert snapshot.get("browser_unexpected") == snapshot.get("browser_flaky") == 0, "browser failures/flaky results not accepted"
    skips = snapshot.get("browser_configuration_skips")
    assert isinstance(skips, list) and len(skips) == snapshot.get("browser_configuration_skipped"), "unexplained browser skips"
    assert len({(r.get("file"), r.get("title"), r.get("project")) for r in skips}) == len(skips), "duplicate skipped evidence identity"
    for skip in skips:
        assert skip.get("file") in browser_files and skip.get("project") == "mobile", "unexpected skipped evidence scenario"
        assert skip.get("reason") == "发布包单次桌面检查" and skip.get("title"), "skip reason must describe local configuration"
    print(f"{path.relative_to(root)}: {len(topics)} non-additive topic audit records; "
          f"{len(results)} separate illustrative records; no curriculum percentage/attainment claim")
