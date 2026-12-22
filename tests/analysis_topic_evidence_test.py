"""Independent mutations for bounded Strategies/Complexity material audits."""
import copy
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_reference_topic_evidence import check_reference_topic_map, count_states
from check_curriculum_crosswalk import check_crosswalk


class AnalysisEvidenceTest(unittest.TestCase):
    def setUp(self):
        self.paths = [ROOT / f'docs/plans/curriculum-crosswalks/university-al-{unit}-cs2023.json'
                      for unit in ('strategies', 'complexity')]
        self.maps = [json.loads(p.read_text()) for p in self.paths]

    def check(self, data, index=0):
        check_reference_topic_map(self.paths[index], data, ROOT)

    def mutate(self, change, message, *, outcome=False):
        for index, original in enumerate(self.maps):
            with self.subTest(unit=original['knowledge_unit']):
                data = copy.deepcopy(original)
                rows = data['illustrative_outcome_audits' if outcome else 'topic_audits']
                change(data, rows)
                with self.assertRaisesRegex(AssertionError, message):
                    self.check(data, index)

    def test_current_maps_original_entry_and_nonadditive_counts(self):
        for i, data in enumerate(self.maps):
            self.check(data, i)
            check_crosswalk(self.paths[i])
        self.assertEqual(self.maps[0]['topic_audit_counts']['partial'], 3)
        self.assertEqual(self.maps[0]['topic_audit_counts']['unmapped'], 18)
        self.assertEqual(self.maps[1]['topic_audit_counts']['partial'], 8)
        self.assertEqual(self.maps[1]['topic_audit_counts']['unmapped'], 24)
        self.assertEqual([len(d['illustrative_outcome_audits']) for d in self.maps], [9, 20])
        self.assertTrue(all(r['status'] == 'unmapped' for d in self.maps for r in d['illustrative_outcome_audits']))

    def test_topic_and_outcome_omission_duplicate_and_cross_namespace(self):
        for outcome in (False, True):
            self.mutate(lambda d, rows: rows.pop(), 'omission or duplicate', outcome=outcome)
            self.mutate(lambda d, rows: rows.__setitem__(-1, copy.deepcopy(rows[0])), 'omission or duplicate', outcome=outcome)
            self.mutate(lambda d, rows: rows[0].__setitem__('source_key', 'AL-Foundational:1'), 'omission or duplicate', outcome=outcome)

    def test_source_parent_and_own_semantics_are_bound(self):
        for outcome in (False, True):
            self.mutate(lambda d, rows: rows[1].__setitem__('source_parent_key', 'invented-parent'), 'source parent/meaning', outcome=outcome)
            self.mutate(lambda d, rows: rows[0].__setitem__('source_semantics', 'different learning objective'), 'source parent/meaning', outcome=outcome)
            self.mutate(lambda d, rows: rows[0].__setitem__('own_semantics_review', ' \n '), 'own semantics review', outcome=outcome)

    def test_child_and_repeated_example_do_not_credit_parents(self):
        self.mutate(lambda d, rows: rows[0].__setitem__('inferred_from_children', True), 'not be inferred')
        strategies = self.maps[0]
        by_key = {r['source_key']: r for r in strategies['topic_audits']}
        self.assertEqual(by_key['AL-Strategies:1.b.ii']['status'], 'partial')
        for key in ('1', '1.b', '1.c', '1.e', '1.e.iv'):
            self.assertEqual(by_key['AL-Strategies:' + key]['status'], 'unmapped')

    def test_partial_requires_visible_material_and_reviewed_bytes(self):
        def no_page(d, rows):
            next(r for r in rows if r['status'] == 'partial')['evidence'] = ['computer/uni/assets/search-cost-model.js']
        self.mutate(no_page, 'no learner-visible')
        def internal(d, rows):
            next(r for r in rows if r['status'] == 'partial')['evidence_kind'] = 'internal-implementation'
        self.mutate(internal, 'not teaching evidence')
        self.mutate(lambda d, rows: next(r for r in rows if r['status'] == 'partial')['evidence'].append('math/uni/assets/common.css'), 'not bound')

    def test_unknown_is_not_global_absence_or_coverage(self):
        self.mutate(lambda d, rows: rows[-1].__setitem__('status', 'missing'), 'path must be nonempty')
        self.mutate(lambda d, rows: rows[-1]['evidence'].append('computer/uni/search-cost.html'), 'direct coverage evidence')
        for key, value in [('coverage_percentage', 11/53), ('global_stage_mapping_complete', True), ('additive_to_content_requirements', True), ('counting_unit', 'mandatory-requirement')]:
            self.mutate(lambda d, rows: d.__setitem__(key, value), 'non-additive|global|counting')

    def test_illustrative_results_do_not_inherit_topic_or_skill(self):
        self.mutate(lambda d, rows: rows[0].__setitem__('prescriptive', True), 'cannot be mandatory', outcome=True)
        self.mutate(lambda d, rows: rows[0].__setitem__('related_topic_keys', ['AL-Models:1']), 'outside', outcome=True)
        self.mutate(lambda d, rows: rows[0].__setitem__('attainment_claim', True), 'learning attainment', outcome=True)
        self.mutate(lambda d, rows: rows[0].__setitem__('assigned_skill', 'Explain'), 'per-child skill', outcome=True)

    def test_raw_groups_hours_skills_and_cautions_are_preserved(self):
        self.mutate(lambda d, rows: d['recommended_skill_contexts'][0]['source_context'].__setitem__('raw_skill_cells', ['Apply']), 'group source context')
        self.mutate(lambda d, rows: d['recommended_skill_contexts'][0]['source_context'].__setitem__('raw_hour_cells', ['99']), 'group source context')
        self.mutate(lambda d, rows: d['recommended_skill_contexts'][0].__setitem__('attained_skills', ['Explain']), 'not attainment')
        self.mutate(lambda d, rows: d.__setitem__('source_cautions', []), 'source caution')
        self.assertIn('Exp', [s for g in self.maps[1]['recommended_skill_contexts'] for s in g['source_context']['raw_skill_cells']])

    def test_direct_related_and_observation_fingerprints_require_reaudit(self):
        self.mutate(lambda d, rows: d['evidence_snapshot']['path_sha256'].__setitem__('computer/uni/search-cost.html', '0'*64), 're-audit')
        def unbound_related(d, rows):
            rows[0]['related_material'].append({'path': 'math/uni/assets/common.css', 'boundary': 'unreviewed related resource'})
        self.mutate(unbound_related, 'not bound')
        self.mutate(lambda d, rows: d['evidence_snapshot']['observation_records'][0].__setitem__('sha256', '0'*64), 'observation changed')
        self.mutate(lambda d, rows: d['evidence_snapshot']['observation_records'].pop(), 'observation scope')

    def test_source_navigation_counts_and_safe_paths(self):
        self.mutate(lambda d, rows: d.__setitem__('source_tree_sha256', '0'*64), 'source tree changed')
        self.mutate(lambda d, rows: d['navigation_namespaces'].append('ai'), 'navigation')
        self.mutate(lambda d, rows: d['topic_audit_counts'].__setitem__('partial', 53), 'count mismatch')
        self.mutate(lambda d, rows: next(r for r in rows if r['status'] == 'partial')['evidence'].__setitem__(0, '../outside.html'), 'unsafe evidence')

    def test_source_tree_and_old_foundational_contract_stay_separate(self):
        old = ROOT / 'docs/plans/curriculum-crosswalks/university-al-foundational-cs2023.json'
        check_crosswalk(old)
        for data in self.maps:
            source = json.loads((ROOT / data['source_tree']).read_text())
            self.assertTrue(all(r['coverage_status'] is None for r in source['topic_nodes'] + source['illustrative_learning_outcomes']))
        self.mutate(lambda d, rows: d.__setitem__('source_url', d['source_url']+'?changed'), 'source mismatch')

    def test_empty_gap_and_forged_topic_summary_are_rejected(self):
        self.mutate(lambda d, rows: rows[0].__setitem__('gap', ' '), 'incomplete audit')
        self.mutate(lambda d, rows: d.__setitem__('illustrative_outcome_audit_counts', count_states(d['topic_audits'])), 'count mismatch')

    def mutate_reaudit(self, change, message):
        import check_analysis_topic_evidence as guard
        original_local_file = guard.local_file
        for index, original in enumerate(self.maps):
            with self.subTest(unit=original['knowledge_unit']):
                data = copy.deepcopy(original)
                link = data['evidence_snapshot']['current_native_reaudit']
                record = json.loads((ROOT / link['path']).read_text())
                change(record, data)
                with tempfile.TemporaryDirectory() as directory:
                    replacement = Path(directory) / 'review.json'
                    replacement.write_text(json.dumps(record))
                    link['sha256'] = hashlib.sha256(replacement.read_bytes()).hexdigest()
                    def resolve(root, name):
                        return replacement if name == link['path'] else original_local_file(root, name)
                    with patch.object(guard, 'local_file', side_effect=resolve):
                        with self.assertRaisesRegex(AssertionError, message):
                            self.check(data, index)

    def test_changed_inherited_material_requires_current_review_without_rewriting_old_observation(self):
        self.mutate(lambda d, rows: d['evidence_snapshot'].pop('current_native_reaudit'), 'inherited cost material changed; re-audit')
        for data in self.maps:
            self.assertEqual(len(data['evidence_snapshot']['observation_records']), 2)
            self.assertEqual(len(data['evidence_snapshot']['path_sha256']), 30)
            self.assertIn('tests/browser/university-graph-mode-control-accessibility.spec.js', data['evidence_snapshot']['path_sha256'])

    def test_current_review_locator_and_record_fingerprint_are_bound(self):
        self.mutate(lambda d, rows: d['evidence_snapshot']['current_native_reaudit'].__setitem__('path', '../outside.json'), 'unsafe evidence|reaudit locator')
        self.mutate(lambda d, rows: d['evidence_snapshot']['current_native_reaudit'].__setitem__('sha256', '0'*64), 'current reaudit record changed')

    def test_consistently_rehashed_review_still_rejects_semantic_mutations(self):
        mutations = [
            (lambda r,d: r['reviewed_material_sha256'].__setitem__('computer/uni/search-cost.html', '0'*64), 'reaudit material binding'),
            (lambda r,d: r['previous_preparation_hashes'].__setitem__('computer/uni/search-cost.html', '0'*64), 'reaudit prior material binding'),
            (lambda r,d: r.__setitem__('changed_material_paths', []), 'reaudit change identity'),
            (lambda r,d: r['actual_browser_subset']['test_files'].pop(), 'reaudit native scope'),
            (lambda r,d: r['actual_browser_subset'].__setitem__('unexpected', 1), 'reaudit native result'),
            (lambda r,d: r['actual_browser_subset'].__setitem__('flaky', 1), 'reaudit native result'),
            (lambda r,d: r['actual_browser_subset'].__setitem__('passed', 0), 'reaudit native result'),
            (lambda r,d: r['actual_browser_subset'].__setitem__('actual_exit', 1), 'reaudit native result'),
            (lambda r,d: r['actual_visual_review'].__setitem__('files', 0), 'reaudit visual result'),
            (lambda r,d: r['actual_visual_review']['runtime_hashes'].__setitem__('index.html', '0'*64), 'reaudit runtime changed'),
            (lambda r,d: r.__setitem__('formal_audit_pending', True), 'reaudit preparation'),
            (lambda r,d: r.__setitem__('state_changes_allowed', True), 'reaudit claim boundary'),
            (lambda r,d: r.__setitem__('global_stage_mapping_complete', True), 'reaudit claim boundary'),
            (lambda r,d: r.__setitem__('attainment_claim', True), 'reaudit claim boundary'),
            (lambda r,d: r['previous_material_map_states'][d['knowledge_unit']]['topic_audits'].__setitem__(d['knowledge_unit']+':1','verified'), 'reaudit status baseline'),
            (lambda r,d: r['own_average_topic_reviews'].pop(), 'reaudit own-source scope'),
            (lambda r,d: r['own_average_topic_reviews'][0].__setitem__('source_semantics', 'general asymptotic proof'), 'reaudit own-source meaning'),
        ]
        for change, message in mutations:
            with self.subTest(rejection=message):
                self.mutate_reaudit(change, message)
        def duplicate_skip(record, data):
            result = record['actual_browser_subset']
            result['configuration_skips'].append(copy.deepcopy(result['configuration_skips'][0]))
            result['configuration_skipped'] += 1
        self.mutate_reaudit(duplicate_skip, 'reaudit skipped identity')

    def test_finite_average_does_not_credit_general_bounds_strategy_or_illustrative_tasks(self):
        for index, original in enumerate(self.maps):
            data = copy.deepcopy(original)
            key = 'AL-Complexity:2' if index else 'AL-Strategies:1.a'
            row = next(r for r in data['topic_audits'] if r['source_key'] == key)
            row['evidence'].append('computer/uni/search-average.html')
            with self.assertRaisesRegex(AssertionError, 'reaudit average source scope'):
                self.check(data, index)
            data = copy.deepcopy(original)
            outcome = data['illustrative_outcome_audits'][0]
            outcome.update(status='partial', evidence=['computer/uni/search-average.html'], evidence_kind='visible-finite-material')
            data['illustrative_outcome_audit_counts'] = count_states(data['illustrative_outcome_audits'])
            with self.assertRaisesRegex(AssertionError, 'reaudit status baseline|reaudit average source scope'):
                self.check(data, index)


if __name__ == '__main__':
    unittest.main()
