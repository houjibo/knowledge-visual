"""Bind the selected CE25 component judgments to recorded learner actions."""
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlsplit

from liquid_density_history import PAGE as LIQUID_PAGE, ASSETS as LIQUID_ASSETS, before_liquid_density
from lens_interaction_history import PAGE as LENS_PAGE, before_lens_interaction
from lever_learning_history import before_lever_learning as before_lever
from sink_float_history import before_sink_float_task
from volume_responsive_history import before_volume_responsive_layout
from build_site import References
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
FORCE_PAGE = 'physics/middle/force.html'
FORCE_INTERACTION_ONLY_SHA256 = '468d87860dde2dc4b4cfb18d7a1037a5050494ecc291d4717b623a52bb11903e'
FORCE_CURRICULUM_REVIEW_SHA256 = 'bf69920e8eca809b9e605ecfe8a324c67a59b7c5565750c55282168a1f674ccc'
MOTION_FORCE_PAGE = 'physics/middle/motion-force.html'
MOTION_FORCE_INTERACTION_ONLY_SHA256 = 'f52d5f960c0fe4023f27da5f03a491e9d92a873f515e922dfa24e426e2aa7005'
MOTION_FORCE_CURRICULUM_REVIEW_SHA256 = '3eb8e9f86dd25c2b896585d37f198aafdedc619290b9ddf98d8a8fae4ec3945d'
WALKS = 'docs/plans/curriculum-crosswalks'
CONTENT = 'middle-physics-measurement-ce25.json'
ACADEMIC = 'middle-physics-matter-ce25-academic.json'
REVIEW = 'docs/assessments/middle-physics-measurement-material-evidence-2026-12-12.json'
UPDATE = 'docs/assessments/middle-solid-density-material-update-2026-12-12.json'
ATOM_UPDATE = 'docs/assessments/middle-chemistry-isotope-materials-2026-12-12.json'
BASELINE = 'openspec/changes/curriculum-source-gap-baseline'
LEDGER = BASELINE + '/ce25-middle-physics-source-ledger.json'
CHANGE = 'middle-physics-measurement-material-audit'
RECORDS = {
    'solid-density': UPDATE,
    'isotope-mass': ATOM_UPDATE,
    'cross-stage': 'docs/assessments/middle-physics-measurement-observations-2026-12-12.json',
    'matter': 'docs/assessments/middle-physics-matter-observations-2026-12-12.json',
    'phase': 'openspec/changes/archive/2026-12-11-middle-state-change-curve-reliability/validation-snapshot.json',
    'balance': 'validation-mass-density-linkage-preparation.json',
    'auxiliary': 'validation-auxiliary-native-preparation.json',
    'volume-units': BASELINE + '/ce25-physics-crossnav-density-candidate-review-2026-12-11.json',
    'static-review': 'validation-static-semantic-preparation.json',
    'compared-content': 'validation-selected-source-comparison.json',
    'compared-academic': 'validation-matter-academic-comparison.json',
    'compared-experiments': BASELINE + '/ce25-middle-physics-experiments-source-preparation-2026-12-11.json',
}
# A native report can contain several lessons and older versions of an unrelated page.
# Select a single lesson before comparing its loaded bytes to the current site.
ACTIVITIES = {
    'mass-concept': ('solid-density', 'mass-concept', 'physics/middle/mass-density.html'),
    'motion': ('cross-stage', 'motion', 'physics/middle/motion.html'),
    'ruler': ('cross-stage', 'length', 'math/topics/length-measurement/index.html'),
    'timers': ('cross-stage', 'time', 'science/time-measurement.html'),
    'cube-volume': ('matter', 'volume', 'math/topics/volume/index.html'),
    'float-fraction': ('matter', 'density', 'science/sink-float.html'),
    'buoyancy': ('matter', 'buoyancy', 'physics/middle/buoyancy.html'),
    'atom': ('isotope-mass', 'atom', 'chemistry/middle/04-atom-element.html'),
    'water-cycle': ('matter', 'water', 'science/weather-water-cycle.html'),
    'balance': ('solid-density', 'balance', 'physics/middle/mass-density.html'),
    'solid-displacement': ('solid-density', 'solid-displacement', 'physics/middle/mass-density.html'),
    'phase': ('phase', None, 'physics/middle/state-change.html'),
    'current-table': ('auxiliary', 'ohms-law', 'physics/middle/ohms-law.html'),
    'echo': ('auxiliary', 'sound', 'physics/middle/sound.html'),
    'volume-units': ('volume-units', None, 'math/topics/volume-units/index.html'),
}
# Keys are parts of a single source requirement, never additional curriculum units.
# A directed link is an accepted bounded learning action, not a claim of attainment.
DIRECT = {
    '1.2.2': {'mass-meaning': ['mass-concept'], 'solid-mass': ['balance'], 'liquid-mass': ['liquid-density']},
    '1.2.3': {'density-experiment': ['solid-displacement'], 'solid-density': ['solid-displacement'], 'liquid-density': ['liquid-density'], 'density-phenomena': ['buoyancy', 'float-fraction']},
    '2.2.1': {'length-tool': [], 'time-tool': [], 'length-estimate': ['ruler'], 'time-estimate': []},
    '2.2.2': {'speed-description': ['motion'], 'speed-calculation': ['motion'], 'speed-measurement': []},
    '4.1.1': {'tray-balance': ['balance']}, '4.1.2': {'solid-density': ['solid-displacement'], 'liquid-density': ['liquid-density']},
    '1/academic/(1)': {'states-temperature': ['phase'], 'mass-density': ['mass-concept', 'float-fraction'], 'scale': [], 'phenomena': ['water-cycle', 'float-fraction'], 'application': []},
    '1/academic/(2)': {'model-structure': ['atom'], 'phase-heat': ['phase'], 'cite-evidence': [], 'critique': []},
    '1/academic/(3)': {'question': [], 'hypothesis': [], 'design': [], 'use-apparatus': ['balance', 'solid-displacement'], 'obtain-data': ['balance', 'solid-displacement'], 'graph': [], 'interpret': [], 'report': []},
    '1/academic/(4)': {'research': [], 'confidence': [], 'water-cycle': ['water-cycle'], 'environment': [], 'community': []},
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def historical_digest(root, page):
    path = local_file(root, page)
    # Keep the published curriculum review bound to its original page bytes while
    # allowing only separately recorded, exact interaction-only page versions.
    if page == MOTION_FORCE_PAGE and digest(path) == MOTION_FORCE_INTERACTION_ONLY_SHA256:
        return MOTION_FORCE_CURRICULUM_REVIEW_SHA256
    if page == FORCE_PAGE and digest(path) == FORCE_INTERACTION_ONLY_SHA256:
        return FORCE_CURRICULUM_REVIEW_SHA256
    if page == LIQUID_PAGE:
        return hashlib.sha256(before_liquid_density(path.read_text()).encode()).hexdigest()
    if page == LENS_PAGE:
        return hashlib.sha256(before_lens_interaction(path.read_text()).encode()).hexdigest()
    if page == 'physics/middle/simple-machines.html':
        return hashlib.sha256(before_lever(path.read_text()).encode()).hexdigest()
    if page == 'science/sink-float.html':
        return hashlib.sha256(before_sink_float_task(path.read_text()).encode()).hexdigest()
    if page == 'math/topics/volume/index.html':
        return hashlib.sha256(before_volume_responsive_layout(path.read_bytes())).hexdigest()
    return digest(path)


def record_path(root, name):
    relative = RECORDS[name]
    if '/' in relative:
        return local_file(root, relative)
    changes = root / 'openspec/changes'
    locations = [changes / CHANGE, *(changes / 'archive').glob('????-??-??-' + CHANGE)]
    actual = [folder / relative for folder in locations if (folder / relative).is_file()]
    assert len(actual) == 1, f'{name}: expected one active or archived observation'
    return actual[0]


def lesson_resources(root, page):
    source = local_file(root, page)
    parser = References()
    parser.feed(source.read_text(encoding='utf-8'))
    resources = {page}
    for _, ref in parser.items:
        url = urlsplit(ref)
        filename = unquote(url.path)
        if not url.netloc and not url.scheme and Path(filename).suffix.lower() in {'.css', '.js', '.png', '.svg', '.webp', '.jpg', '.jpeg'}:
            resources.add((source.parent / filename).resolve().relative_to(root.resolve()).as_posix())
    return resources


def native_slice(name, topic, page, record):
    """Return two normal flows, observed images and their independently recorded release."""
    if name in {'cross-stage', 'matter', 'solid-density', 'isotope-mass'}:
        flows = [f for f in record['flows'] if f['topic'] == topic]
        revisions = {rev for f in flows for rev in (f['before'], f['after'])}
        images = [i for i in record['images'] if i['topic'] == topic]
        if topic == 'length':
            images = [i for i in images if (i['width'], i['state']) != (1280, 'estimate')]
            supplement = record['supplement']
            assert supplement['before'] == supplement['after'] == record['observed_deployment_revision']
            assert supplement['question'] == next(f['observed']['question'] for f in flows if f['width'] == 1280)
            assert supplement['feedback'] and not supplement['errors']
            assert {i['state'] for i in images if i['width'] == 1280} == {'ruler', 'estimate-settled'}
        if name == 'isotope-mass':
            images = [i for i in images if i['state'] == 'carbon']
        if name in {'solid-density', 'isotope-mass'}:
            assert record['environment'] == 'clean-local-checkout' and not record['errors']
            assert revisions == {record['observed_revision']}
        else:
            assert revisions == {record['observed_deployment_revision']}
    elif name == 'volume-units':
        public = record['public_observation']
        assert public['preManifest'] == public['postManifest']
        revisions = {public['preManifest']['revision']}
        cases = [f for f in public['cases'] if f['page'] == page]
        assert all(f['passed'] and f['unseeded'] and f['faultInjection'] is False for f in cases)
        # This historical capture stored a common resource list for the two routes.
        flows = [{'width': f['width'], 'normalNative': True, 'faultInjection': False,
                  'loaded': public['observedFiles']} for f in cases]
        images = [i for i in public['shots'] if urlsplit(i['url']).path.endswith('/' + page)]
    else:
        if name == 'balance':
            selected = record['observation_passes'][1]
            assert selected['actual_exit'] == 0
            public = selected['report']
        elif name == 'phase':
            assert record['actual_acceptance']['normal_public_cases_passed'] == 14
            public = record['actual_public_visual_review']
        else:
            assert name == 'auxiliary' and record['diagnostic']['actual_exit'] == 1
            public = record['diagnostic']['actual_visual_review']
            assert {failure['topic'] for failure in public['actionFailures']} == {'state-change'}
        flows = [f for f in public['flows'] if topic is None or f['topic'] == topic]
        images = [i for i in public.get('images', public.get('shots', [])) if topic is None or i['topic'] == topic]
        revisions = {m['revision'] for f in flows for m in (f['beforeManifest'], f['afterManifest'])}
    assert len(flows) == 2 and {f['width'] for f in flows} == {320, 1280}, f'{page}: missing normal viewport'
    assert all(f['normalNative'] is True and f['faultInjection'] is False for f in flows), page
    assert len(revisions) == 1 and {i['width'] for i in images} == {320, 1280}, page
    assert all(i.get('actually_viewed', i.get('actual_viewed')) is True for i in images), page
    return flows, images, revisions.pop()


def check_activity(root, key, entry, record):
    name, topic, page = ACTIVITIES[key]
    assert set(entry) == {'page', 'record', 'observed_revision', 'resources', 'images', 'action', 'result', 'limit'}
    assert (entry['page'], entry['record']) == (page, name), f'{key}: wrong lesson or report'
    assert all(isinstance(entry[k], str) and entry[k].strip() for k in ['action', 'result', 'limit'])
    flows, images, revision = native_slice(name, topic, page, record)
    assert entry['observed_revision'] == revision, f'{key}: release drift'
    expected_images = sorted(i['sha256'] for i in images)
    assert entry['images'] == expected_images and len(set(expected_images)) == len(images), f'{key}: image identity drift'
    paths = lesson_resources(root, page)
    if page == LIQUID_PAGE:
        assert LIQUID_ASSETS <= paths
        paths -= LIQUID_ASSETS
    assert set(entry['resources']) == paths, f'{key}: omitted page or direct dependency'
    for flow in flows:
        observed = {r['path']: r['sha256'] for r in flow['loaded'] if r['path'] in paths}
        assert observed == entry['resources'], f'{key}: bytes differ from source receipt at {flow["width"]}'
    for path, expected in entry['resources'].items():
        assert historical_digest(root, path) == expected, f'{key}: material changed, re-audit {path}'


def check_map(data, ledger, academic):
    dimension = 'academic-requirement' if academic else 'content-requirement'
    fields = {'schema_version', 'id', 'title', 'source_version', 'source_url', 'source_sha256',
              'source_ledger', 'baseline_status', 'dimension', 'review_date', 'review_level', 'scope',
              'evidence_review', 'unreviewed_locators', 'unreviewed_status', 'coverage_percentage',
              'global_stage_mapping_complete', 'attainment_claim', 'summary', 'requirements'}
    fields.update({'companion_map', 'non_additive_with'} if academic else {'companion_academic_map'})
    fields.add('liquid_density_review')
    assert data['liquid_density_review'] == 'docs/assessments/middle-liquid-density-2026-12-21.json'
    assert set(data) == fields, 'unexpected fields can introduce unsupported coverage or attainment'
    source_rows = ledger['topic_academic_paragraphs' if academic else 'content_nodes']
    assert data['schema_version'] == 1 and data['id'] == ('CE25-PHY-MAT-ACA' if academic else 'CE25-PHY-MEAS') and data['baseline_status'] == 'current'
    assert data['dimension'] == dimension and data['source_ledger'] == LEDGER and data['evidence_review'] == ATOM_UPDATE
    assert (data['source_url'], data['source_version'], data['source_sha256']) == tuple(ledger['source'][k] for k in ['url', 'version', 'sha256'])
    assert data['attainment_claim'] is False and data['global_stage_mapping_complete'] is False and data['coverage_percentage'] is None
    selected = {k for k in DIRECT if ('/academic/' in k) == academic}
    rows = data['requirements']
    nodes = {row['locator']: row for row in source_rows}
    assert len(rows) == len(selected) and {r['source_locator'] for r in rows} == selected, 'source omission or dimension mixing'
    assert data['unreviewed_status'] == 'unmapped' and data['unreviewed_locators'] == [loc for loc in nodes if loc not in selected], 'unreviewed source scope changed'
    for row in rows:
        loc = row['source_locator']
        node = nodes[loc]
        suffix = loc.rsplit('(', 1)[1].removesuffix(')') if academic else loc.replace('.', '-')
        assert row['id'] == f"{data['id']}-{suffix}", f'{loc}: source identity drift'
        assert row['source_meaning'] == node['meaning_summary'] and row['pdf_pages'] == node['pdf_pages'] and row['printed_pages'] == node['printed_pages'], f'{loc}: own source meaning or pages changed'
        assert row['ce22_pdf_pages'] == [n + 7 for n in node['printed_pages']], f'{loc}: edition page drift'
        fields = {'id', 'module', 'source_locator', 'source_meaning', 'printed_pages', 'pdf_pages',
                  'ce22_pdf_pages', 'objective', 'status', 'evidence', 'gap', 'next_step'}
        fields.update({'diagnostic_summary', 'diagnostic_checks'} if academic else {'source_components'})
        assert set(row) == fields and all(row[k].strip() for k in ['objective', 'gap', 'next_step']), loc
        parts = row['diagnostic_checks' if academic else 'source_components']
        expected = DIRECT[loc]
        assert len(parts) == len(expected) and {p['key'] for p in parts} == set(expected), f'{loc}: source component omission'
        pages = set()
        for part in parts:
            assert set(part) == {'key', 'objective', 'status', 'evidence', 'direct_observations', 'related_observations', 'gap'}
            direct = expected[part['key']]
            assert part['direct_observations'] == direct, f'{loc}/{part["key"]}: unreviewed or mismatched teaching claim'
            related = part['related_observations']
            assert len(set(related)) == len(related) and set(related) <= ACTIVITIES.keys() and not set(related).intersection(direct)
            evidence = sorted({(LIQUID_PAGE if key == 'liquid-density' else ACTIVITIES[key][2]) for key in direct})
            assert part['status'] == ('partial' if direct else 'unmapped') and part['evidence'] == evidence and part['gap'] and part['objective'], f'{loc}: unsupported component status'
            pages.update(evidence)
        assert row['evidence'] == sorted(pages) and row['status'] == ('partial' if pages else 'unmapped'), f'{loc}: unsupported source status'
    counts = Counter(r['status'] for r in rows)
    assert data['summary'] == {status: counts[status] for status in ('verified', 'partial', 'missing', 'unmapped', 'not-applicable')}


def check_comparisons(records, maps):
    numbered = {r['source_locator']: r for r in maps[0]['requirements']}
    actual = records['compared-content']['source_nodes']
    assert len(actual) == 4 and {r['locator'] for r in actual} == {'1.2.2', '1.2.3', '2.2.1', '2.2.2'}
    for source in actual:
        row = numbered[source['locator']]
        assert row['ce22_pdf_pages'] == [source['ce22_pdf_page']] and row['pdf_pages'] == [source['ce25_pdf_page']]
        assert source['coverage_status'] is None and source['material_evidence'] == [], 'preserve original source preparation'
    experiments = [r for r in records['compared-experiments']['content_requirements'] if r['source_locator'] in {'4.1.1', '4.1.2'}]
    assert {r['source_locator'] for r in experiments} == {'4.1.1', '4.1.2'} and len(experiments) == 2
    for source in experiments:
        row = numbered[source['source_locator']]
        assert row['ce22_pdf_pages'] == [source['ce22_pdf_page']] and row['pdf_pages'] == [source['ce25_pdf_page']]
        assert source['comparison'] == 'retained_after_direct_visual_comparison_of_both_versions'
    academic = {r['source_locator']: r for r in maps[1]['requirements']}
    compared = records['compared-academic']['academic_records']
    assert len(compared) == 4 and {r['locator'] for r in compared} == set(academic)
    for source in compared:
        row = academic[source['locator']]
        assert row['ce22_pdf_pages'] == source['ce22_pdf_pages'] and row['pdf_pages'] == source['pdf_pages']
        assert source['coverage_status'] is None and source['attainment_claim'] is False


def check_material_parent(parent, publication):
    assert set(parent) == {'revision','source_revision','first_docs_revision','run_id','run_url',
                           'public_files','tracked_site_files','runtime_files_identical_to_source'}
    commits = [parent[k] for k in ('revision', 'source_revision', 'first_docs_revision')]
    assert len(set(commits)) == 3 and all(re.fullmatch(r'[0-9a-f]{40}', c) for c in commits)
    archive = publication['archive']['documentation_publication']
    assert parent['source_revision'] == publication['actual_acceptance']['revision'] == archive['source_revision']
    assert parent['first_docs_revision'] == archive['revision']
    assert type(parent['run_id']) is int and parent['run_id'] > 0
    assert parent['run_url'] == 'https://github.com/houjibo/knowledge-visual/actions/runs/' + str(parent['run_id'])
    assert parent['public_files'] == archive['public_files'] and parent['public_files'] > 0
    assert parent['tracked_site_files'] == archive['tracked_site_files'] and parent['tracked_site_files'] >= parent['public_files']
    assert parent['runtime_files_identical_to_source'] is True


def check_solid_update(root, review, update):
    # Keep the published M1 review intact. Only the page with new teaching material gets new observations.
    assert set(update) == {'environment', 'observed_revision', 'learner_sequence', 'flows', 'images', 'errors',
                           'previous_review', 'review_date', 'activities', 'updated_topic'}
    assert update['previous_review'] == {'path': REVIEW, 'sha256': digest(local_file(root, REVIEW))}
    assert re.fullmatch(r'[0-9a-f]{40}', update['observed_revision'])
    activities = {key for key, (name, _, _) in ACTIVITIES.items() if name == 'solid-density'}
    assert set(update['activities']) == activities
    assert {(flow['topic'], flow['width']) for flow in update['flows']} == {
        (key, width) for key in activities for width in (320, 1280)
    } and len(update['flows']) == 2 * len(activities)
    updated = update['updated_topic']
    page = ACTIVITIES['solid-displacement'][2]
    assert updated == {'page': page, 'prior_sha256': review['static_topic_review'][page]['rebound_sha256'],
                       'current_sha256': historical_digest(root, page)}
    stages = {'mass-concept': {'apple'}, 'balance': {'measured'},
              'solid-displacement': {'initial-level', 'immersed-level', 'result', 'new-sample'}}
    expected = {(topic, state, width) for topic, states in stages.items()
                for state in states for width in (320, 1280)}
    images = update['images']
    assert {(i['topic'], i['state'], i['width']) for i in images} == expected and len(images) == len(expected)
    assert all(i['actually_viewed'] is True and i['review'].strip() for i in images)
    for flow in update['flows']:
        if flow['topic'] != 'solid-displacement':
            continue
        observed = flow['observed']
        assert observed['raw'] == '本轮已记录质量 25.4 g，液面从 22 mL 到 32 mL。'
        assert observed['completed'] == '样品 1 · 25.4 g，22 → 32 mL，体积 10 cm³，密度 2.54 g/cm³。'
        assert observed['history'] == [observed['completed']] and '样品 2 待称量' in observed['newSample']
        assert '浸没前的称量记录 25.4 g' in observed['sampleAfterImmersion']
        assert '体积偏大、所算密度偏小' in observed['explanation']
        assert observed['independent'] == {'mass': '100', 'volume': '50', 'density': '2.00'}
        assert observed['cleared'] == dict.fromkeys(('initialLevel', 'finalLevel', 'measuredVolume', 'measuredDensity', 'bubbleEffect'), '')


def check_atom_update(root, atom_update):
    assert set(atom_update) == {'environment', 'observed_revision', 'flows', 'images', 'errors', 'previous_review', 'activities'}
    assert atom_update['previous_review'] == {'path': UPDATE, 'sha256': digest(local_file(root, UPDATE))}
    assert set(atom_update['activities']) == {'atom'}
    expected = {(state, width) for state in ('carbon', 'chlorine-37', 'explanation', 'table-helium', 'table-reading')
                for width in (320, 1280)}
    assert {(i['state'], i['width']) for i in atom_update['images']} == expected
    assert len(atom_update['images']) == len(expected) and len(atom_update['flows']) == 2
    assert all(i['topic'] == 'atom' and i['actually_viewed'] is True and i['review'].strip() for i in atom_update['images'])
    for flow in atom_update['flows']:
        observed = flow['observed']
        assert all(text in observed['carbon'] for text in ('碳-12', '质子数 6', '中子数 6', '电子数 6', '6 + 6 = 12', '12.011'))
        assert observed['shells'] == '第1层 2 个，第2层 4 个'
        for key, sum_text in [('chlorine35', '17 + 18 = 35'), ('chlorine37', '17 + 20 = 37')]:
            assert sum_text in observed[key] and '35.45' in observed[key] and '电子数 17' in observed[key]
        assert '所占比例' in observed['answers']['average'] and '氦-4' in observed['helium']


def check_measurement_evidence(root=ROOT, *, maps=None, review=None, update=None, atom_update=None):
    ledger = json.loads(local_file(root, LEDGER).read_text())
    if maps is None:
        maps = [json.loads(local_file(root, f'{WALKS}/{p}').read_text()) for p in (CONTENT, ACADEMIC)]
    if review is None:
        review = json.loads(local_file(root, REVIEW).read_text())
    if update is None:
        update = json.loads(local_file(root, UPDATE).read_text())
    if atom_update is None:
        atom_update = json.loads(local_file(root, ATOM_UPDATE).read_text())
    check_atom_update(root, atom_update)
    check_solid_update(root, review, update)
    assert len(maps) == 2
    assert all(data['review_date'] == review['review_date'] for data in maps), 'maps and material review have different dates'
    for data, academic in zip(maps, [False, True]):
        check_map(data, ledger, academic)
    assert maps[0]['companion_academic_map'] == ACADEMIC and maps[1]['companion_map'] == CONTENT and maps[1]['non_additive_with'] == maps[0]['id']
    assert set(review) == {'review_date','material_parent','source_ledger_sha256','record_sha256','activities','static_topic_review','source_scope','limits'}
    assert review['source_ledger_sha256'] == digest(local_file(root, LEDGER))
    assert review['source_scope'] == {
        'numbered': len(ledger['content_nodes']), 'academic': len(ledger['topic_academic_paragraphs']),
        'stage_quality_context': len(ledger['stage_quality_context']), 'additive': False,
        'attainment_claim': False, 'global_stage_mapping_complete': False,
    }
    assert set(review['record_sha256']) == set(RECORDS) - {'solid-density', 'isotope-mass'}
    assert set(review['activities']) == set(ACTIVITIES) - {'solid-displacement'}
    records = {}
    for name, expected in review['record_sha256'].items():
        file = record_path(root, name)
        assert digest(file) == expected, f'{name}: source observation changed'
        records[name] = json.loads(file.read_text())
    records['solid-density'] = update
    records['isotope-mass'] = atom_update
    check_comparisons(records, maps)
    check_material_parent(review['material_parent'], records['phase'])
    prior = {p['path']: p['sha256'] for p in records['static-review']['topics']}
    topics = review['static_topic_review']
    assert len(topics) == len(prior) == 20 and set(topics) == set(prior) and review['limits']
    for name, record in topics.items():
        assert set(record) == {'read_in_preparation', 'rebound_sha256'}
        assert record['read_in_preparation'] == prior[name]
        expected = record['rebound_sha256']
        if name == update['updated_topic']['page']:
            expected = update['updated_topic']['current_sha256']
        assert expected == historical_digest(root, name), f'static material changed: {name}'
    current = {**review['activities'], **update['activities'], **atom_update['activities']}
    for key, entry in current.items():
        check_activity(root, key, entry, records[ACTIVITIES[key][0]])
    print('CE25 physics materials: 6 selected content items, 4 separate academic paragraphs, 20 reviewed topic files; bounded native observations')


if __name__ == '__main__':
    check_measurement_evidence()
