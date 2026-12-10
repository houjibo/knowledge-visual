"""Independent mutations reject source drift and unsupported coverage claims."""
import copy
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_ce25_physics_source import LEDGER, check_ledger


class CE25PhysicsSourceTest(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(LEDGER.read_text())

    def reject(self, mutate):
        data = copy.deepcopy(self.data)
        mutate(data)
        with self.assertRaises(AssertionError):
            check_ledger(data)

    def test_valid_source_has_separate_dimensions(self):
        content, academic, quality = check_ledger(self.data)
        self.assertEqual((len(content), len(academic), len(quality)), (89, 20, 4))
        self.assertEqual({r['locator'] for r in content if r['parent'].startswith('4.')},
                         {f'4.{g}.{i}' for g, n in [(1, 9), (2, 12)] for i in range(1, n + 1)})

    def test_omissions_duplicates_and_same_count_replacements(self):
        for field in ['content_nodes', 'topic_academic_paragraphs', 'stage_quality_context']:
            for mode in ['omit', 'duplicate', 'replace']:
                with self.subTest(field=field, mode=mode):
                    def mutate(d):
                        if mode == 'omit': d[field].pop()
                        elif mode == 'duplicate': d[field].append(copy.deepcopy(d[field][0]))
                        else: d[field][-1]['locator'] = 'extra/unsupported'
                    self.reject(mutate)

    def test_parent_child_closure_and_original_namespaces(self):
        self.reject(lambda d: d['content_nodes'][0].update(parent='1.2'))
        self.reject(lambda d: d['content_nodes'][0].update(primary='2'))
        self.reject(lambda d: d['secondary_topics'][0]['children'].pop())
        self.reject(lambda d: d['primary_topics'][0]['children'].append('2.1'))
        self.reject(lambda d: d['topic_academic_paragraphs'][0].update(primary='2'))

    def test_pages_and_meanings_cannot_drift_together(self):
        for field in ['content_nodes', 'topic_academic_paragraphs', 'stage_quality_context']:
            with self.subTest(field=field):
                self.reject(lambda d: d[field][0].update(printed_pages=[1], pdf_pages=[4]))
                self.reject(lambda d: d[field][0].update(meaning_summary='仅点击动画即可证明全面掌握'))
        self.reject(lambda d: d['stage_quality_context'][0].update(locator_kind='official-numbered-requirement'))

    def test_source_fingerprint_mirror_and_page_offset_are_honest(self):
        for key, value in [('sha256', '0' * 64), ('url', 'https://example.com/old.pdf'),
                           ('pdf_pages', 71), ('bytes', 1), ('printed_to_pdf_offset', 7),
                           ('host_kind', 'national-official'), ('national_same_file_publication_verified', True)]:
            with self.subTest(key=key):
                self.reject(lambda d: d['source'].update({key: value}))

    def test_counts_cannot_mix_academic_examples_and_quality(self):
        for key, value in [('numbered_content', 113), ('topic_academic_paragraphs', 24),
                           ('primary_topics', 6), ('secondary_topics', 19),
                           ('additive_across_dimensions', True), ('material_coverage_denominator_established', True)]:
            with self.subTest(key=key):
                self.reject(lambda d: d['source_counts'].update({key: value}))
        self.reject(lambda d: d['content_nodes'].append(copy.deepcopy(d['topic_academic_paragraphs'][0])))

    def test_source_preparation_never_becomes_material_or_attainment(self):
        for field in ['content_nodes', 'topic_academic_paragraphs', 'stage_quality_context']:
            for key, value in [('coverage_status', 'partial'), ('material_evidence', ['physics/middle/motion.html']),
                               ('attainment_claim', True), ('attained_skills', ['Apply'])]:
                with self.subTest(field=field, key=key):
                    self.reject(lambda d: d[field][0].update({key: value}))
        for key, value in [('coverage_percentage', 0), ('coverage_aggregation_allowed', True),
                           ('global_stage_mapping_complete', True), ('attained_skills', ['Apply']),
                           ('attainment_claim', True), ('material_mapping_complete', True),
                           ('requirements', [{'status': 'verified'}])]:
            with self.subTest(key=key):
                self.reject(lambda d: d.update({key: value}))

    def test_read_scope_and_historical_preparation_stay_bound(self):
        self.reject(lambda d: d['actual_review']['pdf_pages_actually_viewed'].pop())
        self.reject(lambda d: d['actual_review']['page_images'].pop())
        self.reject(lambda d: d['actual_review']['page_images'][0].update(actually_viewed=False))
        self.reject(lambda d: d['actual_review']['page_images'][0].update(render_sha256='invalid'))
        self.reject(lambda d: d['actual_review'].update(whole_pdf_read=True))
        self.reject(lambda d: d['actual_review'].update(unread_printed_ranges=[]))
        self.reject(lambda d: d['actual_review'].update(prior_preparation_sha256='0' * 64))

    def test_unperformed_edition_comparisons_remain_unknown(self):
        self.reject(lambda d: d['content_nodes'][0].update(edition_comparison='retained-after-visual-comparison'))
        self.reject(lambda d: d['topic_academic_paragraphs'][0].update(edition_comparison='retained-after-visual-comparison'))
        self.reject(lambda d: d['stage_quality_context'][0].update(edition_comparison='retained-after-visual-comparison'))
        self.reject(lambda d: next(r for r in d['content_nodes'] if r['locator'] == '4.2.12').update(edition_comparison='whole-edition-identical'))


if __name__ == '__main__':
    unittest.main()
