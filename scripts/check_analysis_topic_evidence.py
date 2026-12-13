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
CURRENT_MATERIAL_REAUDIT = 'openspec/changes/curriculum-source-gap-baseline/cs2023-selected-material-navigation-review-2026-12-12.json'
AVERAGE_MATERIALS = {
    'computer/uni/search-average.html', 'computer/uni/assets/search-average-model.js',
    'computer/uni/assets/search-average.js', 'tests/search-average-model.test.js',
    'tests/browser/university-search-average-cost.spec.js',
}
AVERAGE_TOPIC_KEYS = {'AL-Complexity:1', 'AL-Complexity:1.a', 'AL-Complexity:1.c', 'AL-Complexity:1.d'}


def current_reaudit(snapshot, hashes, root, unit, topics, results, prior_hashes):
    link = snapshot.get('current_native_reaudit')
    if link is None:
        return None
    assert isinstance(link, dict) and set(link) == {'path', 'sha256'}, 'invalid current reaudit locator'
    raw = local_file(root, link['path']).read_bytes()
    assert link['path'] == CURRENT_MATERIAL_REAUDIT, 'current reaudit locator changed'
    assert hashlib.sha256(raw).hexdigest() == link['sha256'], 'current reaudit record changed; re-audit'
    record = json.loads(raw)
    assert record.get('kind') == 'bounded-current-material-native-reaudit' and record.get('formal_audit_pending') is False, 'reaudit preparation is not a completed material review'
    assert record.get('state_changes_allowed') is False and record.get('attainment_claim') is False and record.get('global_stage_mapping_complete') is False, 'reaudit claim boundary changed'
    assert record.get('reviewed_material_sha256') == hashes, 'reaudit material binding changed'
    previous = record.get('previous_preparation_hashes')
    assert isinstance(previous, dict) and previous and set(previous) <= set(hashes), 'reaudit prior material binding missing'
    for name, checksum in previous.items():
        assert re.fullmatch(r'[0-9a-f]{64}', checksum), 'reaudit prior material binding invalid'
        if name in prior_hashes:
            assert checksum == prior_hashes[name], 'reaudit prior material binding rewrites an original observation'
    changed = record.get('changed_material_paths')
    assert isinstance(changed, list) and len(changed) == len(set(changed)) and set(changed) == {name for name, checksum in hashes.items() if previous.get(name) != checksum}, 'reaudit change identity differs from reviewed bytes'

    native = record.get('actual_browser_subset', {})
    files = native.get('test_files')
    assert isinstance(files, list) and len(files) == len(set(files)) and set(files) == {name for name in hashes if name.startswith('tests/browser/')}, 'reaudit native scope differs from bound tests'
    assert type(native.get('passed')) is int and native['passed'] > 0 and native.get('actual_exit') == native.get('unexpected') == native.get('flaky') == 0, 'reaudit native result is not successful'
    assert re.fullmatch(r'[0-9a-f]{64}', native.get('raw_report_sha256', '')), 'reaudit native result missing report identity'
    skips = native.get('configuration_skips')
    assert isinstance(skips, list) and len(skips) == native.get('configuration_skipped'), 'reaudit skipped identity/count missing'
    assert len({(s.get('file'), s.get('title'), s.get('project')) for s in skips}) == len(skips), 'reaudit skipped identity duplicated'
    assert all(s.get('file') in files and s.get('title') and s.get('project') == 'mobile' and s.get('reason') == '发布包单次桌面检查' for s in skips), 'reaudit skipped identity has unexplained scope'
    visual = record.get('actual_visual_review', {})
    assert type(visual.get('files')) is int and visual['files'] > 0 and visual.get('all_actually_viewed') is True and re.fullmatch(r'[0-9a-f]{64}', visual.get('manifest_sha256', '')), 'reaudit visual result missing actual review'
    runtime = visual.get('runtime_hashes')
    assert isinstance(runtime, dict) and {p for p in AVERAGE_MATERIALS if not p.startswith('tests/')} <= set(runtime), 'reaudit visual result missing lesson resources'
    shared_catalog_changes = []
    for name, checksum in runtime.items():
        if name == 'assets/topic-catalog.js' and hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() != checksum:
            shared_catalog_changes.append((name, checksum))
        else:
            assert hashlib.sha256(local_file(root, name).read_bytes()).hexdigest() == checksum, 'reaudit runtime changed; re-audit'

    baseline = record.get('previous_material_map_states', {}).get(unit, {})
    assert baseline.get('topic_audits') == {key: row['status'] for key, row in topics.items()} and baseline.get('illustrative_outcome_audits') == {key: row['status'] for key, row in results.items()}, 'reaudit status baseline changed without a separate source review'
    average_keys = {key for key, row in (topics | results).items() if AVERAGE_MATERIALS & set(row['evidence'])}
    assert average_keys == (AVERAGE_TOPIC_KEYS if unit == 'AL-Complexity' else set()), 'reaudit average source scope exceeds four bounded framework locators'
    reviews = record.get('own_average_topic_reviews', [])
    by_key = {r['source_key']: r for r in reviews}
    assert len(reviews) == len(by_key) and set(by_key) == AVERAGE_TOPIC_KEYS, 'reaudit own-source scope omitted/duplicated'
    source = json.loads(local_file(root, 'openspec/changes/curriculum-source-gap-baseline/cs2023-al-complexity-source-tree.json').read_text())
    check_source_tree(source)
    nodes = {r['source_key']: r for r in source['topic_nodes']}
    for key, review in by_key.items():
        assert (review.get('source_parent_key'), review.get('source_semantics')) == (nodes[key]['parent_key'], nodes[key]['paraphrase']), 'reaudit own-source meaning changed'
        assert review.get('status') == 'partial' and all(isinstance(review.get(k), str) and review[k].strip() for k in ['observed', 'gap']), 'reaudit own-source claim exceeds bounded material'
        evidence = review.get('evidence')
        assert isinstance(evidence, list) and AVERAGE_MATERIALS <= set(evidence) <= set(hashes), 'reaudit own-source evidence missing/beyond reviewed material'
        if unit == 'AL-Complexity':
            assert all(topics[key].get(k) == review.get(k) for k in ['source_parent_key', 'source_semantics', 'status', 'observed', 'gap', 'evidence']), 'reaudit own-source row binding changed'
    # Validate the original semantic review first, then the separate metadata-only
    # resource repair. The dated review body and its source conclusions stay fixed.
    if shared_catalog_changes:
        from check_catalog_title_evidence import check_shared_catalog_rebinding
        for name, checksum in shared_catalog_changes:
            check_shared_catalog_rebinding(root, link['path'], link['sha256'], name, checksum)
    return record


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
    gcd = proofs['bounded-gcd-native-semantic-review']
    assert gcd['preManifest'] == gcd['postManifest'] and gcd['preManifest']['revision'] == snapshot['accepted_runtime_revision'], 'GCD observed runtime identity changed'
    assert len(gcd['sources']) == len(gcd['shots']) == 5 and len(gcd['cases']) == 2, 'GCD bounded observation scope changed'
    assert all(case.get('native_only') is True for case in gcd['cases']) and gcd.get('review', '').strip(), 'GCD native review missing'
    assert gcd['first_attempt']['actual_exit'] == 1, 'preserve GCD first harness failure'
    prior_hashes = dict(cost['local_default_full']['audited_source_hashes'])
    for name, row in gcd['sources'].items():
        assert name not in prior_hashes or prior_hashes[name] == row['sha256'], 'original observations disagree about shared material'
        prior_hashes[name] = row['sha256']
    fresh = current_reaudit(snapshot, hashes, root, unit, topics, results, prior_hashes)
    def observed_or_reaudited(name, checksum):
        return hashes.get(name) == checksum or (fresh is not None and fresh['previous_preparation_hashes'].get(name) == checksum and fresh['reviewed_material_sha256'].get(name) == hashes.get(name))
    for name, checksum in cost['local_default_full']['audited_source_hashes'].items():
        if name in hashes:
            assert observed_or_reaudited(name, checksum), 'inherited cost material changed; re-audit'
    for name, row in gcd['sources'].items():
        assert observed_or_reaudited(name, row['sha256']), 'GCD observed material changed; re-audit'
    print(f'{path.relative_to(root)}: {len(topics)} non-additive analysis topic audits; '
          f'{len(results)} separate illustrative records; selected scope only/no attainment')
