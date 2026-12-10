"""Check pinned source organization, independently of visible-material coverage."""
from collections import Counter
import json
import re
from pathlib import Path
from check_reference_topic_evidence import BODY_SHA, BODY_URL, MODEL_SHA, MODEL_URL, source_tree

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'openspec/changes/curriculum-source-gap-baseline'
UNITS = {
    'AL-Strategies': {
        'top': 5, 'children': {'1': 'abcdef', '1.b': ['i', 'ii', 'iii'],
                              '1.e': ['i', 'ii', 'iii', 'iv'], '4': 'abc'},
        'cs_last': 3, 'ka_last': 4, 'counts': (21, 16, 4, 1),
        'outcomes': 7, 'outcome_cs_last': 7, 'outcome_children': {'1': 'ab'},
        'cautions': ['AL-Strategies:1.b', 'AL-Strategies:1.e.iv', 'AL-Strategies:1.c'],
        'contexts': {
            'hash-time-space': (258, ['Explain', 'Explain', 'Apply', 'Explain', 'Explain'], ['1', '1']),
            'tree-strategy': (258, ['Explain', 'Apply', 'Apply', 'Explain', 'Apply', 'Explain'], ['1', '3']),
            'graph-strategy': (258, ['Explain', 'Apply', 'Apply', 'Explain'], ['1', '4']),
            'paradigms': (258, ['Explain'], ['3']), 'transform': (258, ['Explain'], ['1']),
            'exponential-growth': (258, ['Explain'], ['1']),
            'dynamic-programming': (258, ['Explain'], ['1']),
            'brute-dynamic': (259, ['Explain', 'Explain'], ['1'])}},
    'AL-Complexity': {
        'top': 9, 'children': {'1': 'abcd', '2': 'ab',
                              '2.b': ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'],
                              '4': 'abc', '9': 'ab', '9.a': ['i', 'ii'], '9.b': ['i', 'ii']},
        'cs_last': 5, 'ka_last': 9, 'counts': (32, 22, 10, 0),
        'outcomes': 20, 'outcome_cs_last': 13, 'outcome_children': {},
        'cautions': ['AL-Complexity:6', 'AL-Complexity/illustrative-outcomes/12'],
        'contexts': {
            'hash-time-space': (258, ['Explain', 'Explain', 'Apply', 'Explain', 'Explain'], ['1', '1']),
            'framework-asymptotic': (259, ['Exp', 'Explain'], ['1']),
            'growth-classes': (259, ['Evaluate'], ['1']),
            'tractability': (259, ['Explain'], ['2']),
            'brute-dynamic': (259, ['Explain', 'Explain'], ['1'])}},
    'AL-Models': {
        'top': 14, 'children': {'1': 'abcd', '2': 'abcd', '2.a': ['i'], '6': ['a'],
                               '8': 'ab', '9': ['a'], '13': 'abc', '14': 'abcd',
                               '14.a': ['i', 'ii', 'iii', 'iv']},
        'cs_last': 6, 'ka_last': 13, 'counts': (38, 16, 13, 9),
        'outcomes': 21, 'outcome_cs_last': 10, 'outcome_ka_last': 19,
        'outcome_children': {'1': 'abc', '5': 'ab', '20': 'abcd'},
        'cautions': ['AL-Models/illustrative-outcomes/4', 'AL-Models:14',
                     'AL-Models/core-table259', 'AL/page34'],
        'contexts': {'models-cs-core': (259, ['Explain, Apply', 'Explain, Apply',
                     'Explain', 'Explain', 'Explain', 'Explain', 'Explain', 'Explain'],
                     ['1', '1', '3', '1', '2', '1'])}},
    'AL-SEP': {
        'top': 8, 'children': {}, 'cs_last': 7, 'ka_last': 8, 'counts': (8, 7, 1, 0),
        'outcomes': 6, 'outcome_cs_last': 6, 'outcome_children': {},
        'cautions': ['AL-SEP/core-table259', 'AL-SEP:6', 'AL-SEP/shared-hours', 'AL/page34'],
        'contexts': {'sep-shared-context': (259, ['Explain'], ['In SEP Hours'])}}
}


# Independent transcription of reviewed example/group identities, not derived from the ledgers.
EXAMPLES = {
 'AL-Strategies': {
  '1.a': ['linear search', 'selection sort', 'traveling salesperson', 'knapsack'],
  '1.b.i': ['insertion sort', 'topological sort'], '1.b.ii': ['binary search'],
  '1.b.iii': ['Euclid'], '1.c': ['binary search', 'quicksort', 'mergesort', 'Strassen'],
  '1.d': ['Dijkstra', 'Kruskal', 'knapsack'], '1.e.i': ['duplicates via presort'],
  '1.e.ii': ['heapsort'], '1.e.iii': ['least-common-multiple', 'linear programming'],
  '1.e.iv': ['Floyd', 'Warshall', 'Bellman-Ford'], '1.f': ['hashing'],
  '2': ['heuristic A*', 'branch-and-bound', 'backtracking'], '3': ['factorial', 'tree search'],
  '4.b': ['Ford-Fulkerson', 'simplex'], '4.c': ['max-cut', 'balls and bins']},
 'AL-Complexity': {
  '2.b.i': ['array access'], '2.b.ii': ['binary search'], '2.b.iii': ['linear search'],
  '2.b.iv': ['mergesort'], '2.b.v': ['selection sort'],
  '2.b.vi': ['Gaussian elimination O(n^3)'],
  '2.b.vii': ['knapsack', 'SAT', 'TSP', 'all subsets'],
  '2.b.viii': ['Hamiltonian circuit', 'all permutations'], '4.b': ['SAT', 'knapsack', 'TSP']},
 'AL-Models': {'6.a': ['iteration', 'recursion', 'tree search'],
               '12': ['Pspace', 'Savitch’s Theorem'],
               '13.a': ['multi-tape', 'non-deterministic'], '14.d': ['XNOT', 'CNOT']},
 'AL-SEP': {'3': ['Differential Privacy']}}

SEE_ALSO = {'AL-Models': {'2': ['FPL-Translation', 'FPL-Syntax'],
                          '13.b': ['FPL-Functional'], '14': ['AR-Quantum']}}
GROUP_LOCATORS = {
 'hash-time-space': ['AL-Foundational:7', 'AL-Foundational:7a', 'AL-Foundational:1', 'AL-Complexity:2b i', 'AL-Strategies:1f'],
 'tree-strategy': ['AL-Foundational:9', 'AL-Foundational:1', 'AL-Foundational:11c', 'AL-Strategies:2b', 'AL-Foundational:9b', 'AL-Strategies:1e ii'],
 'graph-strategy': ['AL-Foundational:8', 'AL-Foundational:8a', 'AL-Foundational:13', 'AL-Foundational:13a', 'AL-Foundational:13b', 'AL-Strategies:1d', 'AL-Strategies:1e iv'],
 'paradigms': ['1', '1a', '1b', '1c', '1f', '3'], 'transform': ['1e', '1e i', '1e iii'],
 'exponential-growth': ['2'], 'dynamic-programming': ['1e iv'],
 'brute-dynamic': ['AL-Strategies:1a', 'AL-Strategies:1e iv', 'AL-Complexity:2 vii', 'AL-Complexity:2b viii'],
 'framework-asymptotic': ['1', '2', '2a'], 'growth-classes': ['2b'],
 'tractability': ['4', '4a', '4b', '4c'],
 'models-cs-core': ['1', '1a', '2a', '1b', '2b', '1d', '2d', '1c', '2c', '2', '4', '5', '6'],
 'sep-shared-context': ['1', '2', '3', '4', '5', '6']}
GROUP_ASSOCIATIONS = {
 'AL-Strategies': {'hash-time-space': ['1.f'], 'tree-strategy': ['1.b', '1.e.ii'],
  'graph-strategy': ['1.d', '1.e.iv'], 'paradigms': ['1', '1.a', '1.b', '1.c', '1.f', '3'],
  'transform': ['1.e', '1.e.i', '1.e.iii'], 'exponential-growth': ['2'],
  'dynamic-programming': ['1.e.iv'], 'brute-dynamic': ['1.a', '1.e.iv']},
 'AL-Complexity': {'hash-time-space': ['2.b.i'], 'framework-asymptotic': ['1', '2', '2.a'],
  'growth-classes': ['2.b'], 'tractability': ['4', '4.a', '4.b', '4.c'],
  'brute-dynamic': ['2.b.vii', '2.b.viii']},
 'AL-Models': {'models-cs-core': ['1', '1.a', '2.a', '1.b', '2.b', '1.d', '2.d',
                                '1.c', '2.c', '2', '4', '5', '6', '6.a']},
 'AL-SEP': {'sep-shared-context': ['1', '2', '3', '4', '5', '6', '7']}}

REGISTERED = [('foundational', 'AL-Foundational'), ('strategies', 'AL-Strategies'),
              ('complexity', 'AL-Complexity'), ('models', 'AL-Models'), ('sep', 'AL-SEP')]


def topic_page(unit, loc):
    if unit == 'AL-Strategies':
        return 28
    if unit == 'AL-Complexity':
        return 29 if int(loc.split('.')[0]) <= 5 else 30
    if unit == 'AL-Models':
        return 32 if loc in ['14.a.ii', '14.a.iii', '14.a.iv', '14.b', '14.c', '14.d'] else 31
    return 33


def outcome_page(unit, number):
    if unit == 'AL-Strategies':
        return 29
    if unit == 'AL-Complexity':
        return 30 if number <= 17 else 31
    if unit == 'AL-Models':
        return 32 if number <= 16 else 33
    return 33


def exact_keys(row, keys, context):
    assert isinstance(row, dict) and set(row) == set(keys.split()), f'unrecognized/missing {context} fields'


def expected_paths(config):
    expected = {str(i): None for i in range(1, config['top'] + 1)}
    for parent, children in config['children'].items():
        expected.update({parent + '.' + child: parent for child in children})
    return expected


def check_source_tree(data):
    unit = data.get('knowledge_unit')
    if unit == 'AL-Foundational':
        return source_tree(data)
    assert unit in UNITS, 'unregistered source unit'
    c = UNITS[unit]
    exact_keys(data, 'document_kind source_version source_url source_sha256 structure_url structure_sha256 knowledge_unit source_tree_counts_only coverage_aggregation_allowed coverage_percentage global_stage_mapping_complete attainment_claim scope_note topic_nodes illustrative_learning_outcomes illustrative_record_count core_table_scope core_table_contexts source_cautions review_provenance', 'source')
    assert (data.get('source_sha256'), data.get('source_url'), data.get('structure_sha256'),
            data.get('structure_url')) == (BODY_SHA, BODY_URL, MODEL_SHA, MODEL_URL), 'pinned source drift'
    assert data.get('document_kind') == 'source-topic-tree-and-illustrative-outcomes-preparation', 'source kind drift'
    assert data.get('coverage_aggregation_allowed') is False and data.get('coverage_percentage') is None, 'source is non-additive'
    assert data.get('global_stage_mapping_complete') is False and data.get('attainment_claim') is False, 'no global completion/attainment'
    paths = expected_paths(c)
    rows = data.get('topic_nodes', [])
    nodes = {r['source_path']: r for r in rows}
    assert len(rows) == len(nodes) == c['counts'][0] and set(nodes) == set(paths), 'source topic omission/duplicate'
    for loc, row in nodes.items():
        exact_keys(row, 'source_key source_path parent_key tier pdf_page printed_page paraphrase children coverage_status see_also source_examples audit_state', 'topic')
        number = int(loc.split('.')[0])
        tier = 'cs-core' if number <= c['cs_last'] else 'ka-core' if number <= c['ka_last'] else 'non-core'
        page = topic_page(unit, loc)
        assert row.get('source_key') == unit + ':' + loc, 'source namespace drift'
        assert row.get('parent_key') == (unit + ':' + paths[loc] if paths[loc] else None), 'source parent drift'
        children = [unit + ':' + k for k, parent in paths.items() if parent == loc]
        assert sorted(row.get('children', [])) == sorted(children), 'source children drift'
        assert row.get('tier') == tier and row.get('printed_page') == row.get('pdf_page') == page, 'source tier/page drift'
        assert row.get('coverage_status') is None and row.get('audit_state') == 'not-yet-formally-mapped', 'source cannot receive coverage'
        assert row.get('see_also') == SEE_ALSO.get(unit, {}).get(loc, []), 'source cross-reference drift'
        assert isinstance(row.get('paraphrase'), str) and row['paraphrase'].strip(), 'missing source meaning'
        examples = row.get('source_examples')
        assert examples == EXAMPLES[unit].get(loc, []), 'source example drift'
    if unit == 'AL-Strategies':
        assert nodes['1.b.ii']['source_examples'] == ['binary search'], 'constant-factor example drift'
        assert 'binary search' in nodes['1.c']['source_examples'], 'repeated example belongs to both source topics'
        assert nodes['1.e.iv']['source_examples'] == ['Floyd', 'Warshall', 'Bellman-Ford'], 'dynamic programming context drift'
    elif unit == 'AL-Complexity':
        assert nodes['2.b.vi']['source_examples'] == ['Gaussian elimination O(n^3)'], 'polynomial example drift'
        assert nodes['2.b.viii']['source_examples'] == ['Hamiltonian circuit', 'all permutations'], 'factorial example drift'
    actual = Counter(r['tier'] for r in rows)
    assert data.get('source_tree_counts_only') == {
        'top_level_topics': c['top'], 'subordinate_topics': len(paths) - c['top'],
        'all_topic_nodes': len(paths), 'by_tier_nodes': {t: actual[t] for t in ['cs-core', 'ka-core', 'non-core']}}, 'source counts drift'
    assert tuple(actual[t] for t in ['cs-core', 'ka-core', 'non-core']) == c['counts'][1:], 'source tier totals drift'
    outcome_paths = {str(i): None for i in range(1, c['outcomes'] + 1)}
    for parent, children in c['outcome_children'].items():
        outcome_paths.update({parent + '.' + child: parent for child in children})
    outcomes = data.get('illustrative_learning_outcomes', [])
    by_locator = {r['locator']: r for r in outcomes}
    prefix = unit + '/illustrative-outcomes/'
    assert len(outcomes) == len(by_locator) == len(outcome_paths) and set(by_locator) == {prefix + k for k in outcome_paths}, 'illustrative omission/duplicate'
    assert data.get('illustrative_record_count') == len(outcomes), 'illustrative count drift'
    for loc, parent in outcome_paths.items():
        row = by_locator[prefix + loc]; n = int(loc.split('.')[0])
        exact_keys(row, 'locator paraphrase tier pdf_page printed_page prescriptive coverage_status parent_key', 'illustrative')
        assert row.get('parent_key') == (prefix + parent if parent else None), 'illustrative parent drift'
        assert row.get('prescriptive') is False and row.get('coverage_status') is None, 'illustrative is neither mandatory nor coverage'
        page = outcome_page(unit, n)
        tier = ('cs-core' if n <= c['outcome_cs_last'] else
                'ka-core' if n <= c.get('outcome_ka_last', c['outcomes']) else 'non-core')
        assert row.get('pdf_page') == row.get('printed_page') == page and row.get('tier') == tier, 'illustrative continuation/tier drift'
        assert isinstance(row.get('paraphrase'), str) and row['paraphrase'].strip(), 'missing illustrative meaning'
    cautions = data.get('source_cautions', [])
    assert [r.get('locator') for r in cautions] == c['cautions'] and all(r.get('note', '').strip() for r in cautions), 'source caution omission/drift'
    assert data.get('core_table_scope') == 'selected-reviewed-group-contexts-only;no-per-child-skill-assignment', 'not a full skill audit'
    contexts = data.get('core_table_contexts', [])
    by_id = {r['context_id']: r for r in contexts}
    assert len(contexts) == len(by_id) == len(c['contexts']) and set(by_id) == set(c['contexts']), 'skill group omission/duplicate'
    for key, (page, skills, hours) in c['contexts'].items():
        row = by_id[key]
        exact_keys(row, 'context_id table_page printed_locators related_body_keys raw_skill_cells raw_hour_cells skill_assignment attained_skills hours_additive_to_topics note', 'skill group')
        assert (row.get('table_page'), row.get('raw_skill_cells'), row.get('raw_hour_cells')) == (page, skills, hours), 'raw skill/hour context drift'
        assert row.get('skill_assignment') == 'unresolved-group-context-only' and row.get('attained_skills') == [], 'group skill cannot be assigned/attained'
        assert row.get('hours_additive_to_topics') is False, 'shared hours are not topic requirements'
        assert row.get('note', '').strip() and row.get('printed_locators') == GROUP_LOCATORS[key], 'original group locator drift'
        keys = row.get('related_body_keys')
        assert keys == [unit + ':' + loc for loc in GROUP_ASSOCIATIONS[unit][key]], 'group source association drift'
    provenance = data.get('review_provenance', {})
    pages = {'AL-Strategies': [28, 29], 'AL-Complexity': [29, 30, 31],
             'AL-Models': [31, 32, 33, 34], 'AL-SEP': [33, 34]}[unit]
    tables = [258, 259] if unit in ['AL-Strategies', 'AL-Complexity'] else [259]
    assert provenance.get('source_pdf_sha256') == BODY_SHA and provenance.get('pinned_local_bytes_not_new_download') is True, 'review provenance drift'
    assert provenance.get('actual_viewed_pages') == pages and provenance.get('table_pages') == tables, 'review page scope drift'
    images = provenance.get('reviewed_page_images', [])
    assert [r.get('pdf_page') for r in images] == pages + tables, 'review image omission/duplicate'
    assert all(re.fullmatch(r'[0-9a-f]{64}', r.get('sha256', '')) for r in images), 'invalid review image hash'
    report = ('docs/assessments/university-cs2023-analysis-source-trees-2026-12-10.md'
              if unit in ['AL-Strategies', 'AL-Complexity'] else
              'docs/assessments/university-cs2023-models-sep-source-trees-2026-12-11.md')
    assert provenance.get('review_report') == report, 'review report drift'
    return nodes, by_locator


def check_registered_trees(base=BASE):
    results = []
    for short, unit in REGISTERED:
        path = base / ('cs2023-al-' + short + '-source-tree.json')
        data = json.loads(path.read_text())
        assert data.get('knowledge_unit') == unit, 'registered source unit/file mismatch'
        results.append(check_source_tree(data))
    return results


def main():
    for (_, unit), (nodes, outcomes) in zip(REGISTERED, check_registered_trees()):
        print(f'{unit}: {len(nodes)} source topics, {len(outcomes)} separate illustrative records; no coverage credit')


if __name__ == '__main__':
    main()
