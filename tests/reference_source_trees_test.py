"""Mutations protect source scope without awarding any material coverage."""
import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_reference_source_trees import BASE, check_source_tree, check_registered_trees


class ReferenceSourceTreesTest(unittest.TestCase):
    def setUp(self):
        self.trees = {s: json.loads((BASE / ('cs2023-al-' + s + '-source-tree.json')).read_text())
                      for s in ['foundational', 'strategies', 'complexity', 'models', 'sep']}

    def reject(self, short, mutation, message):
        d = copy.deepcopy(self.trees[short]); mutation(d)
        with self.assertRaisesRegex(AssertionError, message):
            check_source_tree(d)

    def node(self, d, loc):
        return next(r for r in d['topic_nodes'] if r['source_path'] == loc)

    def test_all_registered_sources_and_existing_foundational_delegate(self):
        results = check_registered_trees()
        self.assertEqual([(len(n), len(o)) for n, o in results],
                         [(49, 13), (21, 9), (32, 20), (38, 30), (8, 6)])
        self.reject('foundational', lambda d: d['topic_nodes'].pop(), 'omission or duplicate')

    def test_deep_nodes_cannot_be_omitted_duplicated_or_replaced_at_same_count(self):
        for short, loc in [('strategies', '1.e.iv'), ('complexity', '9.b.ii')]:
            for mode in ['omit', 'duplicate', 'replace']:
                def mutate(d):
                    row = self.node(d, loc)
                    if mode == 'omit': d['topic_nodes'].remove(row)
                    elif mode == 'duplicate': d['topic_nodes'].append(copy.deepcopy(row))
                    else: row['source_path'] = '98'
                with self.subTest(short=short, mode=mode):
                    self.reject(short, mutate, 'omission/duplicate')

    def test_deep_parent_and_child_edges_remain_bidirectional(self):
        self.reject('strategies', lambda d: self.node(d, '1.e.iv').update(parent_key='AL-Strategies:1'), 'parent drift')
        self.reject('complexity', lambda d: self.node(d, '9.b')['children'].clear(), 'children drift')
        self.reject('strategies', lambda d: self.node(d, '1.e')['children'].append('AL-Strategies:1.e.iv'), 'children drift')

    def test_tier_page_namespace_and_cross_references_cannot_drift(self):
        for field, value, message in [('tier', 'cs-core', 'tier/page'), ('pdf_page', 29, 'tier/page'),
                                      ('source_key', 'AL-Strategies:9.b.ii', 'namespace'),
                                      ('see_also', ['AL-Models'], 'cross-reference')]:
            with self.subTest(field=field):
                self.reject('complexity', lambda d: self.node(d, '9.b.ii').update({field: value}), message)

    def test_all_examples_are_bound_to_their_original_source_positions(self):
        for short, original in self.trees.items():
            if short == 'foundational': continue
            for row in original['topic_nodes']:
                if row['source_examples']:
                    with self.subTest(short=short, loc=row['source_path']):
                        self.reject(short, lambda d: self.node(d, row['source_path'])['source_examples'].pop(), 'example drift')
        self.reject('strategies', lambda d: self.node(d, '1.c').update(source_examples=['quicksort']), 'example drift')

    def test_continued_complexity_outcomes_and_strategy_subitems_are_not_lost(self):
        for loc in ['18', '19', '20']:
            self.reject('complexity', lambda d: d['illustrative_learning_outcomes'].remove(next(r for r in d['illustrative_learning_outcomes'] if r['locator'].endswith('/'+loc))), 'illustrative omission')
        self.reject('strategies', lambda d: d['illustrative_learning_outcomes'][1].update(parent_key=None), 'illustrative parent')
        self.reject('complexity', lambda d: d['illustrative_learning_outcomes'][-1].update(pdf_page=30), 'continuation/tier')
        self.reject('complexity', lambda d: d['illustrative_learning_outcomes'][13].update(tier='cs-core'), 'continuation/tier')

    def test_illustrative_is_not_mandatory_or_material_coverage(self):
        for short in ['strategies', 'complexity']:
            self.reject(short, lambda d: d['illustrative_learning_outcomes'][0].update(prescriptive=True), 'neither mandatory')
            self.reject(short, lambda d: d['illustrative_learning_outcomes'][0].update(coverage_status='partial'), 'neither mandatory')

    def test_source_status_cannot_claim_global_coverage_or_attainment(self):
        for short in ['strategies', 'complexity']:
            for key, value, message in [('coverage_aggregation_allowed', True, 'non-additive'),
                                         ('coverage_percentage', 1, 'non-additive'),
                                         ('global_stage_mapping_complete', True, 'completion/attainment'),
                                         ('attainment_claim', True, 'completion/attainment')]:
                with self.subTest(short=short, key=key):
                    self.reject(short, lambda d: d.update({key: value}), message)
            self.reject(short, lambda d: d['topic_nodes'][0].update(coverage_status='verified'), 'cannot receive coverage')

    def test_raw_exp_shared_hours_and_group_scope_are_not_guessed(self):
        self.reject('complexity', lambda d: d['core_table_contexts'][1]['raw_skill_cells'].__setitem__(0, 'Explain'), 'raw skill/hour')
        self.reject('strategies', lambda d: d['core_table_contexts'][3].update(raw_hour_cells=['3']*6), 'raw skill/hour')
        self.reject('strategies', lambda d: d['core_table_contexts'][3].update(skill_assignment='per-child'), 'cannot be assigned')
        self.reject('complexity', lambda d: d['core_table_contexts'][0].update(attained_skills=['Explain']), 'cannot be assigned')
        self.reject('complexity', lambda d: d['core_table_contexts'][0].update(hours_additive_to_topics=True), 'shared hours')

    def test_original_table_numbering_and_associations_do_not_get_silently_corrected(self):
        self.reject('strategies', lambda d: d['core_table_contexts'][1]['printed_locators'].__setitem__(3, 'AL-Strategies:1b'), 'original group locator')
        self.reject('complexity', lambda d: d['core_table_contexts'][-1]['printed_locators'].__setitem__(2, 'AL-Complexity:2b vii'), 'original group locator')
        self.reject('strategies', lambda d: d['core_table_contexts'][3]['related_body_keys'].append('AL-Strategies:1.e'), 'association drift')
        self.reject('complexity', lambda d: d['core_table_contexts'].pop(), 'group omission')

    def test_source_fingerprints_cautions_and_counts_are_independent(self):
        for short in ['strategies', 'complexity']:
            for key in ['source_sha256', 'structure_sha256', 'source_url', 'structure_url']:
                self.reject(short, lambda d: d.update({key:'changed'}), 'pinned source')
            self.reject(short, lambda d: d['source_cautions'].pop(), 'caution omission')
            self.reject(short, lambda d: d['source_tree_counts_only'].update(all_topic_nodes=999), 'counts drift')
            self.reject(short, lambda d: d.update(illustrative_record_count=999), 'illustrative count')

    def test_extra_fields_cannot_smuggle_in_requirements_or_attained_skills(self):
        self.reject('strategies', lambda d: d.update(requirements=[{'status':'verified'}]), 'source fields')
        self.reject('complexity', lambda d: d['topic_nodes'][0].update(attained_skills=['Apply']), 'topic fields')
        self.reject('complexity', lambda d: d['illustrative_learning_outcomes'][0].update(mandatory=True), 'illustrative fields')
        self.reject('strategies', lambda d: d['core_table_contexts'][0].update(assigned_skills=['Apply']), 'skill group fields')

    def test_review_provenance_keeps_pinned_page_scope_and_image_identities(self):
        self.reject('complexity', lambda d: d['review_provenance']['actual_viewed_pages'].pop(), 'page scope')
        self.reject('strategies', lambda d: d['review_provenance']['reviewed_page_images'].pop(), 'image omission')
        self.reject('strategies', lambda d: d['review_provenance']['reviewed_page_images'][0].update(sha256='bad'), 'image hash')
        self.reject('complexity', lambda d: d['review_provenance'].update(pinned_local_bytes_not_new_download=False), 'provenance')

    def test_registry_file_names_cannot_swap_units(self):
        with tempfile.TemporaryDirectory() as directory:
            base=Path(directory)
            for short, d in self.trees.items():
                (base / ('cs2023-al-'+short+'-source-tree.json')).write_text(json.dumps(d))
            check_registered_trees(base)
            (base/'cs2023-al-strategies-source-tree.json').write_text(json.dumps(self.trees['complexity']))
            with self.assertRaisesRegex(AssertionError, 'registered source unit/file'):
                check_registered_trees(base)

    def test_models_cross_page_quantum_children_keep_identity_parent_and_tier(self):
        for loc in ['14.a.ii', '14.a.iii', '14.a.iv', '14.b', '14.c', '14.d']:
            with self.subTest(loc=loc):
                self.reject('models', lambda d: d['topic_nodes'].remove(self.node(d, loc)), 'omission/duplicate')
                self.reject('models', lambda d: self.node(d, loc).update(pdf_page=31), 'tier/page')
                self.reject('models', lambda d: self.node(d, loc).update(tier='ka-core'), 'tier/page')
        self.reject('models', lambda d: self.node(d, '14.a.iv').update(parent_key='AL-Models:14'), 'parent drift')
        self.reject('models', lambda d: self.node(d, '14.a')['children'].pop(), 'children drift')

    def test_models_nested_outcomes_and_late_continuation_are_not_flattened(self):
        def outcome(d, loc):
            return next(r for r in d['illustrative_learning_outcomes']
                        if r['locator'] == 'AL-Models/illustrative-outcomes/' + loc)
        for loc in ['17', '18', '19', '20', '20.a', '20.b', '20.c', '20.d', '21']:
            self.reject('models', lambda d: d['illustrative_learning_outcomes'].remove(outcome(d, loc)), 'illustrative omission')
        for loc in ['1.a', '1.b', '1.c', '5.a', '5.b', '20.a', '20.b', '20.c', '20.d']:
            self.reject('models', lambda d: outcome(d, loc).update(parent_key=None), 'illustrative parent')
        for loc in ['17', '20.a', '21']:
            self.reject('models', lambda d: outcome(d, loc).update(pdf_page=32), 'continuation/tier')
        self.reject('models', lambda d: outcome(d, '17').update(tier='cs-core'), 'continuation/tier')
        self.reject('models', lambda d: outcome(d, '20.a').update(tier='ka-core'), 'continuation/tier')

    def test_new_unit_cross_references_and_examples_cannot_migrate(self):
        self.reject('models', lambda d: self.node(d, '2')['see_also'].pop(), 'cross-reference')
        self.reject('models', lambda d: self.node(d, '13.b').update(see_also=['FPL-Syntax']), 'cross-reference')
        self.reject('models', lambda d: self.node(d, '14')['source_examples'].append('CNOT'), 'example drift')
        self.reject('sep', lambda d: self.node(d, '2')['source_examples'].append('Differential Privacy'), 'example drift')

    def test_sep_body_topics_and_six_row_table_are_not_forced_to_same_numbering(self):
        self.reject('sep', lambda d: d['topic_nodes'].remove(self.node(d, '3')), 'omission/duplicate')
        self.reject('sep', lambda d: self.node(d, '8').update(tier='cs-core'), 'tier/page')
        self.reject('sep', lambda d: d['core_table_contexts'][0]['printed_locators'].append('7'), 'original group locator')
        self.reject('sep', lambda d: d['core_table_contexts'][0]['related_body_keys'].remove('AL-SEP:3'), 'association drift')
        self.reject('sep', lambda d: d['core_table_contexts'][0].update(raw_hour_cells=['1']), 'raw skill/hour')

    def test_new_source_units_cannot_receive_skills_coverage_or_mandatory_outcomes(self):
        for short in ['models', 'sep']:
            self.reject(short, lambda d: d['topic_nodes'][0].update(coverage_status='verified'), 'cannot receive coverage')
            self.reject(short, lambda d: d['illustrative_learning_outcomes'][-1].update(prescriptive=True), 'neither mandatory')
            self.reject(short, lambda d: d['illustrative_learning_outcomes'][0].update(coverage_status='partial'), 'neither mandatory')
            self.reject(short, lambda d: d['core_table_contexts'][0].update(attained_skills=['Explain']), 'cannot be assigned')
            self.reject(short, lambda d: d['core_table_contexts'][0].update(skill_assignment='per-child'), 'cannot be assigned')
            self.reject(short, lambda d: d.update(global_stage_mapping_complete=True), 'completion/attainment')

    def test_new_source_provenance_and_cautions_keep_reviewed_scope(self):
        for short in ['models', 'sep']:
            self.reject(short, lambda d: d['source_cautions'].pop(), 'caution omission')
            self.reject(short, lambda d: d['review_provenance']['actual_viewed_pages'].pop(), 'page scope')
            self.reject(short, lambda d: d['review_provenance']['reviewed_page_images'].pop(), 'image omission')
            self.reject(short, lambda d: d.update(illustrative_record_count=21), 'illustrative count')


if __name__ == '__main__':
    unittest.main()
