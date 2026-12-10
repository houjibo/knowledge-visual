"""Check selected Strategies/Complexity materials without curricular aggregation."""
import hashlib
import json
import re

from check_reference_topic_evidence import audit_rows, count_states, local_file
from check_reference_source_trees import check_source_tree


UNITS = {'AL-Strategies': 'strategies', 'AL-Complexity': 'complexity'}
OBSERVATIONS = {
    'accepted-search-cost-runtime-and-native':
        'openspec/changes/archive/2026-12-11-university-search-cost-analysis/validation-snapshot.json',
    'bounded-gcd-native-semantic-review':
        'openspec/changes/curriculum-source-gap-baseline/cs2023-analysis-selected-material-native-review-2026-12-11.json',
}


def check_analysis_topic_map(path, data, root):
    unit = data.get('knowledge_unit')
    assert unit in UNITS, 'unsupported analysis source unit'
    assert data.get('dimension') == 'reference-topic-evidence', 'analysis audit dimension changed'
    assert data.get('id') == 'CS2023-' + unit.upper(), 'analysis source identity changed'
    assert data.get('additive_to_content_requirements') is False, 'reference topics are non-additive'
    assert data.get('coverage_percentage') is None and data.get('global_stage_mapping_complete') is False, 'unsupported global coverage'
    assert data.get('counting_unit') == 'source-locator-audit-record', 'invalid counting unit'
    namespaces = data.get('navigation_namespaces')
    assert isinstance(namespaces, list) and len(namespaces) == 2 and set(namespaces) == {'computer', 'ai'}, 'shared navigation source duplicated/omitted'
    source_path = 'openspec/changes/curriculum-source-gap-baseline/cs2023-al-' + UNITS[unit] + '-source-tree.json'
    assert data.get('source_tree') == source_path, 'analysis source tree locator changed'
    source_bytes = local_file(root, source_path).read_bytes()
    assert hashlib.sha256(source_bytes).hexdigest() == data.get('source_tree_sha256'), 'source tree changed; re-audit'
    source = json.loads(source_bytes)
    assert source.get('knowledge_unit') == unit, 'source unit mismatch'
    check_source_tree(source)
    assert (data.get('source_url'), data.get('source_sha256'), data.get('source_version')) == (
        source['source_url'], source['source_sha256'], source['source_version']), 'analysis source mismatch'
    nodes = {r['source_key']: r for r in source['topic_nodes']}
    outcomes = {r['locator']: r for r in source['illustrative_learning_outcomes']}
    topics = audit_rows(root, data.get('topic_audits'), nodes, outcome=False)
    results = audit_rows(root, data.get('illustrative_outcome_audits'), outcomes, outcome=True)
    assert data.get('topic_audit_counts') == count_states(list(topics.values())), 'topic audit count mismatch'
    assert data.get('illustrative_outcome_audit_counts') == count_states(list(results.values())), 'outcome audit count mismatch'
    for audits, originals in [(topics, nodes), (results, outcomes)]:
        for key, row in audits.items():
            original = originals[key]
            assert (row.get('source_parent_key'), row.get('source_semantics')) == (
                original['parent_key'], original['paraphrase']), 'audit source parent/meaning changed'
            assert isinstance(row.get('own_semantics_review'), str) and row['own_semantics_review'].strip(), 'missing own semantics review'
            assert row.get('scope_review_kind') == 'selected-visible-material-only', 'selected material scope changed'
            assert not ({'assigned_skill', 'attained_skills', 'assigned_hours'} & row.keys()), 'per-child skill/hour cannot be inferred'
    for row in results.values():
        assert all(key in nodes for key in row['related_topic_keys']), 'outcome points outside its topic source tree'
    groups = data.get('recommended_skill_contexts')
    assert isinstance(groups, list) and len(groups) == len(source['core_table_contexts']), 'group source context omitted/duplicated'
    for actual, original in zip(groups, source['core_table_contexts']):
        assert actual.get('source_context') == original, 'group source context changed'
        assert actual.get('attained_skills') == [] and actual.get('attainment_claim') is False, 'recommended skill is not attainment'
    assert data.get('skill_scope') == source['core_table_scope'], 'group-only skill scope changed'
    assert data.get('source_cautions') == source['source_cautions'], 'source caution omitted or rewritten'
    for caution in source['source_cautions']:
        row = (topics | results)[caution['locator']]
        if row['status'] == 'verified':
            local_file(root, row.get('source_caution_resolution'))

    snapshot = data.get('evidence_snapshot', {})
    for key in ['source_revision', 'accepted_runtime_revision']:
        assert re.fullmatch(r'[0-9a-f]{40}', snapshot.get(key, '')), 'missing evidence revision'
    hashes = snapshot.get('path_sha256')
    assert isinstance(hashes, dict) and hashes, 'missing observed material hashes'
    for name, checksum in hashes.items():
        assert hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() == checksum, f'learning evidence changed; re-audit {name}'
    all_rows = [*topics.values(), *results.values()]
    direct = {p for r in all_rows for p in r['evidence']}
    related = {r['path'] for row in all_rows for r in row['related_material']}
    assert direct | related <= set(hashes), 'direct/related learning material not bound to audited source bytes'
    local_file(root, snapshot.get('report'))
    assert snapshot.get('claim', '').strip(), 'missing observation inheritance scope'
    observations = snapshot.get('observation_records', [])
    assert len(observations) == len(OBSERVATIONS) and {r.get('kind') for r in observations} == set(OBSERVATIONS), 'observation scope omitted/duplicated'
    proofs = {}
    for record in observations:
        assert record.get('path') == OBSERVATIONS[record['kind']], 'observation locator changed'
        raw = local_file(root, record['path']).read_bytes()
        assert hashlib.sha256(raw).hexdigest() == record.get('sha256'), 'observation changed; re-audit'
        proofs[record['kind']] = json.loads(raw)
    cost = proofs['accepted-search-cost-runtime-and-native']['actual_acceptance']
    assert cost['revision'] == snapshot['accepted_runtime_revision'] and cost['seven_jobs'] == 'success', 'cost observation identity changed'
    assert cost['local_default_full']['default_full'] == 'passed' and cost['public_files'] == 36 and cost['public_native_passed'] == 164, 'cost inherited observation incomplete'
    assert cost['public_visual_files'] == 17 and cost['public_unseeded_discovery_passed'] == 2, 'cost inherited observation scope changed'
    for name, checksum in cost['local_default_full']['audited_source_hashes'].items():
        if name in hashes:
            assert checksum == hashes[name], 'inherited cost material changed; re-audit'
    gcd = proofs['bounded-gcd-native-semantic-review']
    assert gcd['preManifest'] == gcd['postManifest'] and gcd['preManifest']['revision'] == snapshot['accepted_runtime_revision'], 'GCD observed runtime identity changed'
    assert len(gcd['sources']) == len(gcd['shots']) == 5 and len(gcd['cases']) == 2, 'GCD bounded observation scope changed'
    assert all(case.get('native_only') is True for case in gcd['cases']) and gcd.get('review', '').strip(), 'GCD native review missing'
    assert gcd['first_attempt']['actual_exit'] == 1, 'preserve GCD first harness failure'
    for name, row in gcd['sources'].items():
        assert hashes.get(name) == row['sha256'], 'GCD observed material changed; re-audit'
    print(f'{path.relative_to(root)}: {len(topics)} non-additive analysis topic audits; '
          f'{len(results)} separate illustrative records; selected scope only/no attainment')
