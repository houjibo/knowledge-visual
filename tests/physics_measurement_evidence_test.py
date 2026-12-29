"""Keep prerequisites, visible measurements and learner attainment distinguishable."""
import copy
import hashlib
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_physics_measurement_evidence import (ACADEMIC, ACTIVITIES, ATOM_UPDATE, CONTENT, LEDGER, REVIEW, UPDATE, WALKS,
                                                MOTION_FORCE_INTERACTION_ONLY_SHA256, MOTION_FORCE_PAGE,
                                                MOTION_FORCE_CURRICULUM_REVIEW_SHA256, historical_digest,
                                                check_activity, check_map, check_material_parent,
                                                check_measurement_evidence, record_path)
from sink_float_history import before_sink_float_task
from lens_interaction_history import PAGE as LENS_PAGE, before_lens_interaction


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


class PhysicsMeasurementEvidenceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.ledger = read(ROOT / LEDGER)
        cls.maps = [read(ROOT / WALKS / name) for name in [CONTENT, ACADEMIC]]
        cls.review = read(ROOT / REVIEW)
        cls.update = read(ROOT / UPDATE)
        cls.atom_update = read(ROOT / ATOM_UPDATE)

    def reject_map(self, academic, mutate):
        data = copy.deepcopy(self.maps[int(academic)])
        mutate(data)
        with self.assertRaises(AssertionError):
            check_map(data, self.ledger, academic)

    def reject_observation(self, key, mutate):
        current = {**self.review['activities'], **self.update['activities'], **self.atom_update['activities']}
        entry = copy.deepcopy(current[key])
        report = read(record_path(ROOT, ACTIVITIES[key][0]))
        mutate(entry, report)
        with self.assertRaises(AssertionError):
            check_activity(ROOT, key, entry, report)

    def test_real_materials_with_separate_denominators(self):
        check_measurement_evidence(ROOT, maps=self.maps, review=self.review)
        self.assertEqual([d['summary']['partial'] for d in self.maps], [6, 4])
        self.assertEqual([len(d['unreviewed_locators']) for d in self.maps], [83, 16])
        self.assertEqual(len(self.ledger['stage_quality_context']), 4)
        self.assertTrue(all(row['coverage_status'] is None for row in self.ledger['content_nodes']))

    def test_motion_force_review_retains_read_receipt_and_rebinds_current_bytes(self):
        page = MOTION_FORCE_PAGE
        record = self.review['static_topic_review'][page]
        current = hashlib.sha256((ROOT / page).read_bytes()).hexdigest()
        self.assertEqual(record['read_in_preparation'], MOTION_FORCE_CURRICULUM_REVIEW_SHA256)
        self.assertEqual(current, MOTION_FORCE_INTERACTION_ONLY_SHA256)
        self.assertEqual(historical_digest(ROOT, page), MOTION_FORCE_CURRICULUM_REVIEW_SHA256)

    def test_motion_force_historical_guard_rejects_any_other_page_bytes(self):
        page = MOTION_FORCE_PAGE
        changed_bytes = (ROOT / page).read_bytes() + b'\n<!-- unreviewed change -->\n'
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / page
            path.parent.mkdir(parents=True)
            path.write_bytes(changed_bytes)
            normalized = historical_digest(Path(temporary), page)
        self.assertEqual(normalized, hashlib.sha256(changed_bytes).hexdigest())
        self.assertNotEqual(normalized, MOTION_FORCE_CURRICULUM_REVIEW_SHA256)

    def test_lens_interaction_markers_reconstruct_the_original_reviewed_page(self):
        record = self.review['static_topic_review'][LENS_PAGE]
        source = (ROOT / LENS_PAGE).read_text(encoding='utf-8')
        restored = before_lens_interaction(source)
        self.assertEqual(hashlib.sha256(restored.encode()).hexdigest(), record['read_in_preparation'])
        self.assertEqual(historical_digest(ROOT, LENS_PAGE), record['rebound_sha256'])

    def test_lens_historical_guard_rejects_unmarked_edits_and_broken_markers(self):
        page = ROOT / LENS_PAGE
        original = page.read_text(encoding='utf-8')
        changed = original + '\n<!-- unreviewed lens content -->\n'
        with tempfile.TemporaryDirectory() as temporary:
            copy = Path(temporary) / LENS_PAGE
            copy.parent.mkdir(parents=True)
            copy.write_text(changed, encoding='utf-8')
            self.assertNotEqual(historical_digest(Path(temporary), LENS_PAGE),
                                self.review['static_topic_review'][LENS_PAGE]['read_in_preparation'])
        with self.assertRaises(AssertionError):
            before_lens_interaction(original.replace('lens-interaction:script:end', 'lens-interaction:script:removed'))

    def test_own_locator_and_full_component_set(self):
        self.reject_map(False, lambda d: d['requirements'][0].update(id='CE25-PHY-MEAS-1-2-3'))
        self.reject_map(False, lambda d: d['requirements'].__setitem__(1, copy.deepcopy(d['requirements'][0])))
        self.reject_map(False, lambda d: d['requirements'][1]['source_components'].pop(2))
        self.reject_map(False, lambda d: d['requirements'][0].update(source_meaning='只计算给定质量与体积的商'))
        self.reject_map(True, lambda d: d['requirements'][2]['diagnostic_checks'].pop(0))
        self.reject_map(True, lambda d: d['requirements'][0].update(ce22_pdf_pages=[18]))

    def test_recomputed_component_and_source_status_still_need_direct_evidence(self):
        def promote(d):
            row = next(r for r in d['requirements'] if r['source_locator'] == '4.1.2')
            part = next(p for p in row['source_components'] if p['key'] == 'liquid-density')
            part.update(status='partial', direct_observations=['solid-displacement'], evidence=['physics/middle/mass-density.html'])
            row.update(status='partial', evidence=part['evidence'])
            d['summary'].update(partial=6, unmapped=0)
        self.reject_map(False, promote)
        self.reject_map(False, lambda d: d['requirements'][0]['source_components'][0].update(evidence=[]))
        self.reject_map(False, lambda d: d['requirements'][3]['source_components'][-1].update(direct_observations=['motion']))

    def test_open_inquiry_and_attitudes_cannot_inherit_a_model_or_quiz(self):
        for locator, key, action in [('1/academic/(2)', 'cite-evidence', 'phase'),
                                     ('1/academic/(3)', 'report', 'current-table'),
                                     ('1/academic/(4)', 'confidence', 'balance'),
                                     ('1/academic/(4)', 'environment', 'water-cycle')]:
            with self.subTest(locator=locator, key=key):
                def promote(d):
                    row = next(r for r in d['requirements'] if r['source_locator'] == locator)
                    part = next(p for p in row['diagnostic_checks'] if p['key'] == key)
                    part.update(status='partial', direct_observations=[action], evidence=[ACTIVITIES[action][2]])
                self.reject_map(True, promote)

    def test_current_resource_bytes_and_complete_dependency_set(self):
        self.reject_observation('atom', lambda e, _: e['resources'].pop('chemistry/middle/assets/common.css'))
        self.reject_observation('phase', lambda e, _: e['resources'].update({'physics/middle/assets/state-change-curve-model.js': '0' * 64}))
        def rewrite_receipts(entry, report):
            page = entry['page']
            entry['resources'][page] = 'f' * 64
            for flow in report['flows']:
                for r in flow['loaded']:
                    if r['path'] == page:
                        r['sha256'] = 'f' * 64
        self.reject_observation('motion', rewrite_receipts)

    def test_sink_float_history_normalizes_only_the_task_first_ui(self):
        source = (ROOT / 'science/sink-float.html').read_text(encoding='utf-8')
        normalized = before_sink_float_task(source)
        self.assertIn('<div class="panel">\n        <h3>选择物体</h3>', normalized)
        self.assertNotIn('sink-float-experiment', normalized)
        self.assertNotIn('float-explanations', normalized)
        with self.assertRaises(AssertionError):
            before_sink_float_task(source.replace('🎯 先选物体，再试液体密度', '🧪 新的挑战', 1))

    def test_case_selection_and_actual_images(self):
        self.reject_observation('volume-units', lambda entry, _: entry.update(page='physics/middle/buoyancy.html'))
        self.reject_observation('ruler', lambda e, _: e['images'].pop())
        def hide_width(entry, report):
            for flow in report['flows']:
                if flow['topic'] == 'mass-concept':
                    flow['width'] = 1280
        self.reject_observation('mass-concept', hide_width)
        def remove_visual_review(entry, report):
            shot = next(i for i in report['images'] if i['topic'] == 'water')
            shot['actually_viewed'] = False
        self.reject_observation('water-cycle', remove_visual_review)

    def test_failed_historical_diagnostic_and_fault_injection_are_distinct(self):
        self.reject_observation('current-table', lambda _, r: r['diagnostic'].update(actual_exit=0))
        def mark_injected(entry, record):
            next(flow for flow in record['flows'] if flow['topic'] == 'balance')['faultInjection'] = True
        self.reject_observation('balance', mark_injected)

    def test_no_coverage_aggregation_or_promotion_outside_review(self):
        self.reject_map(False, lambda d: d.update(coverage_percentage=5 / 89))
        self.reject_map(False, lambda d: d.update(unreviewed_status='missing'))
        self.reject_map(True, lambda d: d['unreviewed_locators'].pop())
        self.reject_map(True, lambda d: d['requirements'][2].update(attained_skills=['提出猜想']))
        self.reject_map(False, lambda d: d.update(stage_quality_added_to_total=True))

    def test_rebound_measurements_and_unrelated_historical_materials(self):
        def reject(mutate):
            updated = copy.deepcopy(self.update)
            mutate(updated)
            with self.assertRaises(AssertionError):
                check_measurement_evidence(ROOT, maps=self.maps, review=self.review, update=updated)

        def measured(data):
            return next(f['observed'] for f in data['flows'] if f['topic'] == 'solid-displacement')

        reject(lambda d: d['previous_review'].update(sha256='0' * 64))
        reject(lambda d: d['updated_topic'].update(page='physics/middle/buoyancy.html'))
        reject(lambda d: d['activities'].pop('balance'))
        reject(lambda d: d['activities']['solid-displacement']['resources'].pop('physics/middle/assets/solid-density-lab.js'))
        reject(lambda d: measured(d).update(raw='25 g、22 mL、32 mL'))
        reject(lambda d: measured(d)['cleared'].update(measuredDensity='2.54'))
        reject(lambda d: measured(d)['history'].clear())
        reject(lambda d: d.update(liquid_density_verified=True))

    def test_carbon_reobservation_requires_its_own_counts_and_images(self):
        for mutate in (
            lambda d: d['flows'][0]['observed'].update(carbon='氯-37'),
            lambda d: d['flows'][0]['observed'].update(chlorine37=d['flows'][0]['observed']['chlorine35']),
            lambda d: d['activities']['atom'].update(images=[i['sha256'] for i in d['images'] if i['state'] == 'explanation']),
            lambda d: d['previous_review'].update(sha256='0' * 64),
            lambda d: d.update(chemical_standard_verified=True),
        ):
            with self.subTest(mutation=mutate), self.assertRaises(AssertionError):
                changed = copy.deepcopy(self.atom_update)
                mutate(changed)
                check_measurement_evidence(ROOT, maps=self.maps, review=self.review, atom_update=changed)

    def test_public_lineage_and_durable_observations(self):
        phase = read(record_path(ROOT, 'phase'))
        parent = copy.deepcopy(self.review['material_parent'])
        parent['first_docs_revision'] = parent['source_revision']
        with self.assertRaises(AssertionError):
            check_material_parent(parent, phase)
        changed = copy.deepcopy(self.review)
        changed['record_sha256']['cross-stage'] = '1' * 64
        with self.assertRaises(AssertionError):
            check_measurement_evidence(ROOT, maps=self.maps, review=changed)


if __name__ == '__main__':
    unittest.main()
