"""Reject unrelated byte changes and unsupported claims in shared-title review."""
import copy
import hashlib
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_catalog_title_evidence import CATALOG, HISTORICAL, OLD_CATALOG, REVIEW, check_review, check_shared_catalog_rebinding


class CatalogTitleEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.original = json.loads((ROOT / REVIEW).read_text())

    def reject(self, mutation, message):
        data = copy.deepcopy(self.original)
        mutation(data)
        with self.assertRaisesRegex(AssertionError, message):
            check_review(data)

    def test_current_review_and_explicit_inherited_binding(self):
        check_review()
        name = next(p for p in HISTORICAL if p.startswith('openspec/'))
        self.assertEqual(check_shared_catalog_rebinding(ROOT, name, HISTORICAL[name], CATALOG, OLD_CATALOG), self.original['current_catalog_sha256'])

    def test_prior_resource_identity_cannot_be_rewritten(self):
        self.reject(lambda d: d.__setitem__('old_catalog_sha256', '0' * 64), 'prior bytes')

    def test_repair_cannot_include_extra_title(self):
        self.reject(lambda d: d['changed_titles'].append({'path': 'math/index.html'}), 'repair scope')

    def test_metadata_does_not_upgrade_course_or_repeat_legacy_learning(self):
        for key in ('course_status_change', 'global_stage_mapping_complete', 'attainment_claim', 'legacy_learning_flows_reexecuted'):
            with self.subTest(key=key):
                self.reject(lambda d: d.__setitem__(key, True), 'metadata boundary')

    def test_missing_historical_observation_is_rejected(self):
        self.reject(lambda d: d['historical_records'].pop(next(iter(HISTORICAL))), 'historical scope')

    def test_forged_historical_fingerprint_is_rejected(self):
        self.reject(lambda d: d['historical_records'][next(iter(HISTORICAL))].__setitem__('sha256', '0' * 64), 'historical observation')

    def test_other_loaded_resources_cannot_be_omitted(self):
        self.reject(lambda d: d['historical_records'][next(iter(HISTORICAL))]['other_loaded_sha256'].pop('index.html'), 'other-resource scope')

    def test_new_catalog_fingerprint_is_required(self):
        self.reject(lambda d: d.__setitem__('current_catalog_sha256', OLD_CATALOG), 'current bytes')

    def test_explicit_search_terms_cannot_disappear_with_title_cleanup(self):
        self.reject(lambda d: d['explicit_search_keywords']['ai/high/train-test-generalization.html'].remove('训练集'), 'keyword scope')

    def test_oracle_and_browser_failures_cannot_be_marked_accepted(self):
        self.reject(lambda d: d['metadata_audit'].__setitem__('after_mismatches', 1), 'oracle scope')
        self.reject(lambda d: d['browser_subset'].__setitem__('skipped', 1), 'browser result')

    def test_unrelated_catalog_alias_change_fails_even_with_recomputed_hash(self):
        raw = (ROOT / CATALOG).read_text()
        changed = raw.replace('"aliases":[', '"aliases":["invented-alias",', 1).encode()
        self.assertNotEqual(changed, raw.encode())
        data = copy.deepcopy(self.original)
        data['current_catalog_sha256'] = hashlib.sha256(changed).hexdigest()
        data['shared_resource_changes'][CATALOG]['current_sha256'] = data['current_catalog_sha256']
        read_bytes = Path.read_bytes
        with patch.object(Path, 'read_bytes', lambda path: changed if path == ROOT / CATALOG else read_bytes(path)):
            with self.assertRaisesRegex(AssertionError, 'non-title fields'):
                check_review(data)

    def test_unrelated_lesson_resource_change_requires_separate_review(self):
        read_bytes = Path.read_bytes
        with patch.object(Path, 'read_bytes', lambda path: b'changed lesson' if path == ROOT / 'assets/css/subject-learning.css' else read_bytes(path)):
            with self.assertRaisesRegex(AssertionError, 'other loaded resource'):
                check_review()

    def test_inherited_review_cannot_be_forged(self):
        name = next(p for p in HISTORICAL if p.startswith('openspec/'))
        with self.assertRaisesRegex(AssertionError, 'inherited observation'):
            check_shared_catalog_rebinding(ROOT, name, '0' * 64, CATALOG, OLD_CATALOG)


if __name__ == '__main__':
    unittest.main()
