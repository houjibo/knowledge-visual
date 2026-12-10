"""Guard source scope and non-additive audit claims with independent mutations."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_reference_topic_evidence import check_reference_registry, check_reference_topic_map, count_states, source_tree
from check_curriculum_crosswalk import check_crosswalk

MAP = ROOT / 'docs/plans/curriculum-crosswalks/university-al-foundational-cs2023.json'
LEDGER = ROOT / 'openspec/changes/curriculum-source-gap-baseline/cs2023-al-foundational-source-tree.json'


class ReferenceEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(MAP.read_text())
        self.ledger = json.loads(LEDGER.read_text())

    def check(self):
        check_reference_topic_map(MAP, self.data, ROOT)

    def row(self, key):
        return next(r for r in self.data['topic_audits'] if r['source_key'] == 'AL-Foundational:' + key)

    def test_current_bounded_map_and_original_entry(self):
        self.check()
        check_crosswalk(MAP)
        self.assertEqual(self.data['topic_audit_counts']['partial'], 10)
        self.assertEqual(self.data['topic_audit_counts']['unmapped'], 39)
        self.assertEqual(self.data['illustrative_outcome_audit_counts']['partial'], 6)
        self.assertEqual(self.row('6')['status'], 'partial')
        self.assertEqual(self.row('6.a')['status'], 'unmapped')
        self.assertEqual(self.row('13.a')['status'], 'unmapped')
        self.assertEqual(self.row('9')['status'], 'partial')
        self.assertEqual(self.row('8.a')['status'], 'partial')
        for key in ('9.a', '9.b', '11.c', '13', '13.b'):
            self.assertEqual(self.row(key)['status'], 'unmapped')

    def test_shared_source_unit_cannot_be_duplicated_across_files(self):
        check_reference_registry(sorted(MAP.parent.glob('*.json')))
        with tempfile.TemporaryDirectory() as directory:
            first, second = [Path(directory) / name for name in ('computer.json', 'ai.json')]
            first.write_text(json.dumps(self.data))
            duplicate = copy.deepcopy(self.data)
            duplicate['id'] += '-AI'
            duplicate['navigation_namespaces'] = ['ai']
            second.write_text(json.dumps(duplicate))
            with self.assertRaisesRegex(AssertionError, 'duplicate current reference source unit'):
                check_reference_registry([first, second])
            duplicate['baseline_status'] = 'historical'
            second.write_text(json.dumps(duplicate))
            check_reference_registry([first, second])
            duplicate['baseline_status'] = 'current'
            duplicate['dimension'] = 'content-requirements'
            second.write_text(json.dumps(duplicate))
            check_reference_registry([first, second])

    def test_topic_omission_duplicate_and_wrong_namespace(self):
        original = copy.deepcopy(self.data)
        for mutation in ('omit-non-core', 'duplicate-source', 'outcome-as-topic'):
            with self.subTest(mutation=mutation):
                self.data = copy.deepcopy(original)
                if mutation == 'omit-non-core': self.data['topic_audits'].pop()
                elif mutation == 'duplicate-source': self.data['topic_audits'][-1] = copy.deepcopy(self.data['topic_audits'][0])
                else: self.data['topic_audits'][0]['source_key'] = self.data['illustrative_outcome_audits'][0]['source_key']
                with self.assertRaisesRegex(AssertionError, 'omission or duplicate'): self.check()

    def test_source_tree_cannot_be_rewritten_to_hide_tiers_or_children(self):
        for mutation in ('omit-ka', 'wrong-parent', 'false-tier', 'source-credit', 'source-hash'):
            with self.subTest(mutation=mutation):
                ledger = copy.deepcopy(self.ledger)
                if mutation == 'omit-ka': ledger['topic_nodes'] = [r for r in ledger['topic_nodes'] if r['source_key'] != 'AL-Foundational:16.c']
                elif mutation == 'wrong-parent': ledger['topic_nodes'][1]['parent_key'] = 'AL-Foundational:2'
                elif mutation == 'false-tier': ledger['topic_nodes'][-1]['tier'] = 'cs-core'
                elif mutation == 'source-credit': ledger['topic_nodes'][0]['coverage_status'] = 'verified'
                else: ledger['source_sha256'] = '0' * 64
                with self.assertRaises(AssertionError): source_tree(ledger)

    def test_cannot_aggregate_or_claim_global_or_student_attainment(self):
        original = copy.deepcopy(self.data)
        for key, value in [('additive_to_content_requirements', True), ('coverage_percentage', 8/49), ('global_stage_mapping_complete', True), ('counting_unit', 'mandatory-requirement')]:
            with self.subTest(key=key):
                self.data = copy.deepcopy(original); self.data[key] = value
                with self.assertRaises(AssertionError): self.check()
        self.data = copy.deepcopy(original); self.row('5')['attainment_claim'] = True
        with self.assertRaisesRegex(AssertionError, 'learning attainment'): self.check()

    def test_partial_requires_visible_page_and_not_internal_implementation(self):
        self.row('5')['evidence'] = ['computer/uni/assets/stack-queue-model.js']
        with self.assertRaisesRegex(AssertionError, 'no learner-visible'): self.check()
        self.setUp(); self.row('8')['evidence_kind'] = 'internal-frontier'
        with self.assertRaisesRegex(AssertionError, 'not teaching evidence'): self.check()

    def test_parent_cannot_be_inferred_or_verified_over_unknown_children(self):
        self.row('6')['inferred_from_children'] = True
        with self.assertRaisesRegex(AssertionError, 'not be inferred'): self.check()
        self.setUp(); self.row('6').update(status='verified', full_scope_review=self.data['evidence_snapshot']['report'])
        self.data['topic_audit_counts'] = count_states(self.data['topic_audits'])
        with self.assertRaisesRegex(AssertionError, 'unverified child'): self.check()

    def test_unknown_and_missing_have_different_evidence_obligations(self):
        self.row('17')['status'] = 'missing'
        with self.assertRaises(AssertionError): self.check()
        self.setUp(); self.row('13.a')['evidence'] = ['computer/middle/network-paths.html']
        with self.assertRaisesRegex(AssertionError, 'direct coverage evidence'): self.check()

    def test_empty_skill_or_illustrative_status_cannot_be_guessed(self):
        self.data['recommended_skill_contexts'][0]['source_context']['skill'] = ['apply']
        with self.assertRaisesRegex(AssertionError, 'skill guessed'): self.check()
        self.setUp(); self.data['recommended_skill_contexts'][1]['attained_skills'] = ['apply']
        with self.assertRaisesRegex(AssertionError, 'not attainment'): self.check()
        self.setUp(); self.data['illustrative_outcome_audits'][0]['prescriptive'] = True
        with self.assertRaisesRegex(AssertionError, 'cannot be mandatory'): self.check()

    def test_outcomes_are_separate_complete_and_cautions_are_retained(self):
        self.data['illustrative_outcome_audits'].pop()
        with self.assertRaisesRegex(AssertionError, 'omission or duplicate'): self.check()
        self.setUp(); self.data['source_cautions'] = []
        with self.assertRaisesRegex(AssertionError, 'caution omitted'): self.check()

    def test_direct_evidence_hash_and_safe_paths_are_enforced(self):
        name = next(iter(self.data['evidence_snapshot']['path_sha256']))
        self.data['evidence_snapshot']['path_sha256'][name] = '0' * 64
        with self.assertRaisesRegex(AssertionError, 're-audit'): self.check()
        self.setUp(); self.row('5')['evidence'][0] = '../outside.html'
        with self.assertRaisesRegex(AssertionError, 'unsafe evidence'): self.check()

    def test_direct_evidence_from_any_navigation_or_file_type_needs_bound_bytes(self):
        original = copy.deepcopy(self.data)
        for path in ('math/uni/discrete-math.html', 'math/uni/assets/common.css'):
            for kind in ('topic', 'illustrative-outcome'):
                with self.subTest(path=path, kind=kind):
                    self.data = copy.deepcopy(original)
                    row = self.row('8') if kind == 'topic' else self.data['illustrative_outcome_audits'][0]
                    if path not in row['evidence']: row['evidence'].append(path)
                    self.data['evidence_snapshot']['path_sha256'].pop(path, None)
                    with self.assertRaisesRegex(AssertionError, 'not bound to audited source bytes'): self.check()

    def test_changed_math_evidence_requires_reaudit(self):
        path = 'math/uni/discrete-math.html'
        if path not in self.row('8')['evidence']: self.row('8')['evidence'].append(path)
        self.data['evidence_snapshot']['path_sha256'][path] = '0' * 64
        with self.assertRaisesRegex(AssertionError, 're-audit'): self.check()

    def test_source_cross_references_cannot_be_deleted_replaced_duplicated_or_inherited(self):
        for key, refs in [('8', []), ('9', ['AL-Models']), ('10', ['MSF-Discrete', 'MSF-Discrete']), ('8.a', ['MSF-Discrete'])]:
            with self.subTest(key=key):
                ledger = copy.deepcopy(self.ledger)
                next(r for r in ledger['topic_nodes'] if r['source_key'] == 'AL-Foundational:' + key)['see_also'] = refs
                with self.assertRaisesRegex(AssertionError, 'source cross-reference drift'): source_tree(ledger)

    def test_navigation_duplicate_count_skip_and_source_mismatch_fail(self):
        self.data['navigation_namespaces'].append('ai')
        with self.assertRaisesRegex(AssertionError, 'duplicated/omitted'): self.check()
        self.setUp(); self.data['topic_audit_counts']['partial'] = 49
        with self.assertRaisesRegex(AssertionError, 'count mismatch'): self.check()
        self.setUp(); self.data['evidence_snapshot']['browser_configuration_skipped'] = 4
        with self.assertRaisesRegex(AssertionError, 'unexplained browser skips'): self.check()
        self.setUp(); self.data['source_url'] += '?different-version'
        with self.assertRaisesRegex(AssertionError, 'source mismatch'): self.check()

    def test_source_outcome_parent_and_empty_skill_are_independently_fixed(self):
        source = copy.deepcopy(self.ledger)
        source['illustrative_learning_outcomes'][0]['subitems'][0], source['illustrative_learning_outcomes'][7]['subitems'][0] = source['illustrative_learning_outcomes'][7]['subitems'][0], source['illustrative_learning_outcomes'][0]['subitems'][0]
        with self.assertRaisesRegex(AssertionError, 'wrong parent'): source_tree(source)
        source = copy.deepcopy(self.ledger); source['core_table_links'][0]['skill'] = ['apply']
        with self.assertRaisesRegex(AssertionError, 'source skill row guessed'): source_tree(source)
        source = copy.deepcopy(self.ledger); source['topic_nodes'][0]['source_path'] = '22'
        with self.assertRaisesRegex(AssertionError, 'source path drift'): source_tree(source)
        source = copy.deepcopy(self.ledger); source['source_cautions'] = []
        with self.assertRaisesRegex(AssertionError, 'source caution scope'): source_tree(source)

    def test_verification_needs_tests_full_scope_and_caution_resolution(self):
        self.row('5').update(status='verified', full_scope_review=self.data['evidence_snapshot']['report'], evidence=['computer/uni/stack-queue.html'])
        with self.assertRaisesRegex(AssertionError, 'no interaction test'): self.check()
        self.setUp(); self.row('5')['status'] = 'verified'
        with self.assertRaisesRegex(AssertionError, 'path must be nonempty'): self.check()
        self.setUp(); self.row('11.c').update(status='verified', evidence=copy.deepcopy(self.row('11.b')['evidence']), evidence_kind='visible-finite-material', full_scope_review=self.data['evidence_snapshot']['report'])
        self.data['topic_audit_counts'] = count_states(self.data['topic_audits'])
        with self.assertRaisesRegex(AssertionError, 'path must be nonempty'): self.check()

    def test_whitespace_or_contradictory_parent_absence_is_rejected(self):
        self.row('5')['gap'] = ' \n '
        with self.assertRaisesRegex(AssertionError, 'incomplete audit'): self.check()
        self.setUp(); self.row('11').update(status='missing', evidence=[], scope_review=self.data['evidence_snapshot']['report'], scope_reason='test bounded audit')
        with self.assertRaisesRegex(AssertionError, 'child contradicts absence'): self.check()
        self.setUp(); self.data['evidence_snapshot']['browser_configuration_skips'][1] = copy.deepcopy(self.data['evidence_snapshot']['browser_configuration_skips'][0])
        with self.assertRaisesRegex(AssertionError, 'duplicate skipped evidence'): self.check()


if __name__ == '__main__':
    unittest.main()
