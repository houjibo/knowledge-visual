"""Preserve the reviewed CE25 source identities without material coverage claims."""
import json
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT / 'openspec/changes/curriculum-source-gap-baseline/ce25-middle-physics-source-ledger.json'
PREPARATION = 'openspec/changes/curriculum-source-gap-baseline/ce25-middle-physics-experiments-source-preparation-2026-12-11.json'

# Independently checked numbering and printed pages, not counts advertised by the ledger.
PAGES = {
    '1.1': [[9]] * 4, '1.2': [[10]] * 4,
    '1.3': [[10], [10, 11], [11], [11]],
    '2.1': [[14]] * 3, '2.2': [[15]] * 6 + [[15, 16], [16], [16]],
    '2.3': [[16]] + [[17]] * 5, '2.4': [[18]] * 6,
    '3.1': [[22]] * 3, '3.2': [[22]] + [[23]] * 3, '3.3': [[23]] * 3,
    '3.4': [[24]] * 7, '3.5': [[24, 25], [25], [25]], '3.6': [[25]] * 3,
    '4.1': [[28]] * 4 + [[29]] * 5, '4.2': [[29]] * 3 + [[30]] * 9,
    '5.1': [[34]] * 3, '5.2': [[35]] * 3, '5.3': [[35], [35, 36], [36]],
}
ACADEMIC_PAGES = {
    '1': [[11, 12], [12], [12], [12]], '2': [[19]] * 4,
    '3': [[25, 26], [26], [26], [26]], '4': [[31]] * 4,
    '5': [[36], [36, 37], [37], [37]],
}
SOURCE = {
    'url': 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180422055.pdf',
    'page_url': 'https://fxzx.qpedu.cn/jhzx/kcjs/kcbz/511641.htm',
    'version': '2022年版2025年修订／日常修订版',
    'sha256': 'f2091d4186524aac408191d9b4a2d04412c6d54798cae1a26c73728ea212bf86',
    'bytes': 65731199, 'pdf_pages': 67, 'host_kind': 'school-public-mirror',
    'national_same_file_publication_verified': False, 'printed_to_pdf_offset': 3,
}
COUNTS = {'primary_topics': 5, 'secondary_topics': 18, 'numbered_content': 89,
          'topic_academic_paragraphs': 20, 'stage_quality_unnumbered_paragraphs': 4,
          'additive_across_dimensions': False, 'material_coverage_denominator_established': False}
ROOT_FIELDS = {'schema_version', 'kind', 'source_id', 'review_date', 'source', 'primary_topics',
               'secondary_topics', 'content_nodes', 'topic_academic_paragraphs', 'stage_quality_context',
               'source_counts', 'actual_review', 'supporting_context', 'coverage_percentage',
               'coverage_aggregation_allowed', 'global_stage_mapping_complete', 'attained_skills',
               'attainment_claim', 'material_mapping_complete'}
# These freeze the reviewed summaries/context and observation manifest, not coverage or row totals.
MEANING_SHA256 = '5e2c1d782593d0af463ab4b138a27affa3de9d0ea772e7834937c05725f3991f'
PAGE_MANIFEST_SHA256 = '09f72968f2c18a63d4a72a659a69d3600ffda360ab8c708652182aa701d9977e'
PREPARATION_SHA256 = '14b4d9640e701c6d36b5facfe59da20bed8ed2e64c0e9c2992161937f690dc88'


def digest(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(',', ':')).encode()).hexdigest()


def meanings(data):
    fields = ['primary_topics', 'secondary_topics', 'content_nodes',
              'topic_academic_paragraphs', 'stage_quality_context']
    return {**{field: {r['locator']: r['meaning_summary'] for r in data[field]} for field in fields},
            'supporting_context': data['supporting_context']}


def indexed(rows, expected, label):
    assert isinstance(rows, list) and len(rows) == len(expected), f'{label}: source omission/duplicate'
    assert all(isinstance(r, dict) for r in rows), f'{label}: invalid record'
    out = {r.get('locator'): r for r in rows}
    assert len(out) == len(rows) and set(out) == set(expected), f'{label}: source identity drift'
    return out


def row_scope(row, pages, dimension, fields):
    assert set(row) == fields, 'source record fields cannot smuggle material or skills'
    assert row['dimension'] == dimension, 'dimensions must remain separate'
    assert row['printed_pages'] == pages and row['pdf_pages'] == [p + 3 for p in pages], 'source page drift'
    assert all(type(p) is int for p in row['printed_pages'] + row['pdf_pages']), 'page integers required'
    assert row['coverage_status'] is None and row['material_evidence'] == [] and row['attainment_claim'] is False, 'source preparation cannot claim material/attainment'
    assert isinstance(row['meaning_summary'], str) and row['meaning_summary'].strip(), 'own meaning missing'


def check_ledger(data, root=ROOT):
    assert set(data) == ROOT_FIELDS, 'source fields cannot smuggle coverage or requirements'
    assert data['schema_version'] == 1 and data['kind'] == 'ce25-middle-physics-numbered-source-ledger'
    assert data['source_id'] == 'CE25-PHYSICS' and data['review_date'] == '2026-12-11'
    assert data['source'] == SOURCE, 'pinned source/mirror/page offset drift'
    assert data['source']['national_same_file_publication_verified'] is False
    assert data['source_counts'] == COUNTS, 'counts or cross-dimension aggregation drift'
    assert all(type(data['source_counts'][k]) is int for k in ['primary_topics', 'secondary_topics', 'numbered_content', 'topic_academic_paragraphs', 'stage_quality_unnumbered_paragraphs'])
    assert data['source_counts']['additive_across_dimensions'] is False and data['source_counts']['material_coverage_denominator_established'] is False
    assert data['coverage_percentage'] is None and data['coverage_aggregation_allowed'] is False
    assert data['global_stage_mapping_complete'] is False and data['material_mapping_complete'] is False
    assert data['attainment_claim'] is False and data['attained_skills'] == [], 'completion/attainment unsupported'
    primary = indexed(data['primary_topics'], [str(i) for i in range(1, 6)], 'primary')
    secondary = indexed(data['secondary_topics'], PAGES, 'secondary')
    for loc, row in primary.items():
        assert set(row) == {'locator', 'meaning_summary', 'children'}
        assert row['children'] == [s for s in PAGES if s.startswith(loc + '.')], 'primary child closure drift'
    for loc, row in secondary.items():
        assert set(row) == {'locator', 'primary', 'meaning_summary', 'children'}
        assert row['primary'] == loc.split('.')[0]
        assert row['children'] == [f'{loc}.{i}' for i in range(1, len(PAGES[loc]) + 1)], 'secondary child closure drift'
    expected = {f'{group}.{i}': pages for group, rows in PAGES.items() for i, pages in enumerate(rows, 1)}
    content = indexed(data['content_nodes'], expected, 'numbered content')
    common = {'locator', 'meaning_summary', 'printed_pages', 'pdf_pages', 'dimension',
              'coverage_status', 'material_evidence', 'attainment_claim', 'edition_comparison'}
    for loc, row in content.items():
        parent = loc.rsplit('.', 1)[0]
        row_scope(row, expected[loc], 'numbered-content', common | {'parent', 'primary'})
        assert row['parent'] == parent and row['primary'] == loc.split('.')[0], 'content parent drift'
        assert row['edition_comparison'] == ('retained-after-visual-comparison' if parent.startswith('4.') else 'not-yet-compared'), 'unperformed comparison cannot be inferred'
    expected = {f'{g}/academic/({i})': pages for g, rows in ACADEMIC_PAGES.items() for i, pages in enumerate(rows, 1)}
    academic = indexed(data['topic_academic_paragraphs'], expected, 'academic paragraphs')
    for loc, row in academic.items():
        unit, _, marker = loc.split('/')
        row_scope(row, expected[loc], 'topic-academic-paragraph', common | {'primary', 'printed_paragraph_marker'})
        assert row['primary'] == unit and row['printed_paragraph_marker'] == marker, 'academic parent/marker drift'
        assert row['edition_comparison'] == ('retained-after-visual-comparison' if unit == '4' else 'not-yet-compared'), 'unperformed academic comparison'
    expected = {f'quality/description/paragraph-{i}': pages for i, pages in enumerate([[39], [39, 40], [40], [40]], 1)}
    quality = indexed(data['stage_quality_context'], expected, 'quality context')
    for loc, row in quality.items():
        row_scope(row, expected[loc], 'stage-quality-context', common | {'locator_kind'})
        assert row['locator_kind'] == 'local-normalized-unumbered-paragraph', 'quality is not official numbered content'
        assert row['edition_comparison'] == 'not-yet-compared', 'unperformed quality comparison'
    assert digest(meanings(data)) == MEANING_SHA256, 'reviewed source meaning/context drift'
    review = data['actual_review']
    assert set(review) == {'pdf_pages_actually_viewed', 'page_images', 'read_scope', 'unread_printed_ranges', 'whole_pdf_read', 'prior_preparation_path', 'prior_preparation_sha256', 'prior_preparation_unchanged'}
    assert review['pdf_pages_actually_viewed'] == list(range(1, 44)) and review['unread_printed_ranges'] == [[41, 60], [61, 64]], 'actual read/unread scope drift'
    assert review['whole_pdf_read'] is False and review['prior_preparation_unchanged'] is True
    assert review['prior_preparation_path'] == PREPARATION and review['prior_preparation_sha256'] == PREPARATION_SHA256
    assert hashlib.sha256((root / PREPARATION).read_bytes()).hexdigest() == PREPARATION_SHA256, 'historical preparation bytes changed'
    assert digest(review['page_images']) == PAGE_MANIFEST_SHA256, 'actual page observation manifest drift'
    assert len(review['page_images']) == 43
    for i, row in enumerate(review['page_images'], 1):
        assert set(row) == {'pdf_page', 'printed_page', 'image_name', 'render_sha256', 'actually_viewed'}
        assert row['pdf_page'] == i and row['printed_page'] == (None if i <= 3 else i - 3) and row['actually_viewed'] is True
    assert review['read_scope'] == 'Cover/toc and printed1-40;all numberedcontent,topicacademic andstagequality pages read'
    return data['content_nodes'], data['topic_academic_paragraphs'], data['stage_quality_context']


if __name__ == '__main__':
    rows, academic, quality = check_ledger(json.loads(LEDGER.read_text()))
    print(f'CE25 physics source: {len(rows)} numbered content, {len(academic)} separate academic paragraphs, {len(quality)} unnumbered quality contexts; materials unknown')

    from check_middle_sound_scope import check_sound_scope
    check_sound_scope()
