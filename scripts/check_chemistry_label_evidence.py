"""Check the bounded CE25 chemistry label exercise and its evidence."""
import hashlib
import json
import re
import struct
from fractions import Fraction
from check_carbon_structure_history import previous_page
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'docs/assessments/middle-chemistry-ce25-full-source-2026-12-15.json'
REVIEW = 'docs/assessments/middle-chemistry-label-comparison-2026-12-15.json'
MAPS = (
    'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25.json',
    'docs/plans/curriculum-crosswalks/middle-chemistry-composition-ce25-academic.json',
)
PAGE = 'chemistry/middle/05-formula.html'
BROWSER = 'tests/browser/middle-chemistry-label-comparison.spec.js'
HISTORICAL = 'docs/assessments/middle-chemistry-composition-source-2026-12-12.json'
ATTACHMENT = 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180408021.pdf'
DIGEST = 'faac3762fd3ceab7e023728bf58b247a6ded7ea5e2b329823fdb0cafa2dfab9f'
CONTENT = ['3.1', '3.2.1', '3.2.2', '3.2.3', '3.3', '3.4', '3.5/(1)', '3.5/(2)']
ACADEMIC = ['3/academic/1', '3/academic/2', '3/academic/3', '3/academic/4']


def load(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def check_labels(source=None, review=None, maps=None):
    source = load(SOURCE) if source is None else source
    review = load(REVIEW) if review is None else review
    maps = [load(path) for path in MAPS] if maps is None else maps
    assert source['id'] == 'CE25-CHEM-SCHOOL-FULL-SOURCE'
    attachment = source['attachment']
    assert (attachment['url'], attachment['http_status'], attachment['bytes'], attachment['sha256'], attachment['pdf_pages']) == (ATTACHMENT, 200, 42361845, DIGEST, 83)
    assert attachment['complete_file_obtained'] is True
    assert attachment['selected_pdf_pages_visually_read'] == [1, 2, 3, 26, 27, 28]
    assert attachment['selected_body_printed_pages'] == [23, 24, 25] and attachment['body_pdf_page_offset'] == 3
    identity = source['identity']
    assert '2025年修订' in identity['cover'] and identity['previous_scan_review'] == HISTORICAL
    assert identity['school_attachment_matches_title_and_selected_scan_meanings'] is True
    assert identity['national_issuer_file_identity_verified'] is False
    assert identity['historical_2022_pdf_is_2025_revision'] is False
    assert source['corroboration']['publisher_interpretation']['is_course_standard_itself'] is False
    assert source['corroboration']['municipal_education_bureau']['proves_attachment_byte_identity'] is False
    scope = source['review_scope']
    assert scope['content_locators'] == CONTENT and scope['academic_locators'] == ACADEMIC
    assert scope['selected_pages_match_previous_scan_meanings'] is True
    assert scope['other_topics_fully_mapped'] is False and scope['coverage_percentage'] is None and scope['learning_attainment_claim'] is False

    assert review['source_review'] == SOURCE and review['page'] == PAGE and review['browser_test'] == BROWSER
    assert (review['content_locator'], review['academic_locator'], review['diagnostic']) == ('3.2.3', '3/academic/2', 'label-comparison')
    resources=lesson_resources(ROOT,PAGE)-{'chemistry/middle/assets/carbon-structure-model.js',
        'chemistry/middle/assets/carbon-structure.js','chemistry/middle/assets/carbon-structure.css'}
    historical={path:digest(path) for path in resources}
    historical[PAGE]=hashlib.sha256(previous_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert review['resources']==historical
    assert review['physical_label_review_completed'] is False and review['learning_attainment_claim'] is False
    # Derive answers from the label masses and relative atomic masses independently of the page model.
    carbonate_mass = 40 + 12 + 3 * 16
    samples = [(Fraction('1.5'), Fraction('0.9')), (Fraction('2.0'), Fraction('1.1'))]
    percentages = [100 * carbonate / tablet for tablet, carbonate in samples]
    calcium = [carbonate * 40 / carbonate_mass for _, carbonate in samples]
    answers = dict(ingredient='CaCO3', percentA=float(percentages[0]), percentB=float(percentages[1]),
                   calciumA=float(calcium[0]), calciumB=float(calcium[1]),
                   equalMass='A' if percentages[0] > percentages[1] else 'B',
                   perTablet='A' if calcium[0] > calcium[1] else 'B')
    assert [flow['width'] for flow in review['flows']] == [1280, 320]
    for flow in review['flows']:
        assert flow['answers'] == answers
        assert all(flow[key] is True for key in ('normal_native', 'error_feedback', 'correction', 'reset', 'no_horizontal_overflow'))
        assert flow['progress_awarded'] is False
    assert [image['width'] for image in review['images']] == [1280, 320]
    for image in review['images']:
        path = f"docs/assessments/evidence/middle-chemistry-labels-{image['width']}.png"
        assert image['path'] == path and image['sha256'] == digest(path)
        header = local_file(ROOT, path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>I', header[16:20])[0] == image['width']
        assert image['actually_viewed'] is True and image['review'].strip()

    publication = review['publication']
    assert re.fullmatch(r'[0-9a-f]{40}', publication['revision'])
    assert publication['workflow_run'] == 'https://github.com/houjibo/knowledge-visual/actions/runs/49433817147'
    assert set(publication['jobs']) == {'browser-interactions (desktop)', 'browser-interactions (mobile)', 'core-checks',
                                       'checks', 'build-release', 'deploy', 'verify-deployment'}
    assert all(result == 'success' for result in publication['jobs'].values())
    assert publication['public_base'] == 'https://houjibo.github.io/knowledge-visual/'
    assert publication['site_files_modified'] is False
    assert publication['matching_resources'] == sorted(review['resources'])
    assert (publication['browser_passed'], publication['browser_skipped']) == (4, 0)

    for walk, locators, partial in zip(maps, (CONTENT, ACADEMIC), (7, 3)):
        assert walk['current_source_review'] == SOURCE and walk['current_material_review'] == REVIEW
        assert walk['source_review'] == HISTORICAL
        assert walk['global_stage_mapping_complete'] is False and walk['coverage_percentage'] is None and walk['attainment_claim'] is False
        assert [row['source_locator'] for row in walk['requirements']] == locators
        assert walk['summary'] == dict(verified=0, partial=partial, missing=0, unmapped=len(locators)-partial, **{'not-applicable': 0})
        assert sum(row['status'] == 'partial' for row in walk['requirements']) == partial
    content = next(row for row in maps[0]['requirements'] if row['source_locator'] == '3.2.3')
    assert content['status'] == 'partial' and PAGE in content['evidence']
    academic = next(row for row in maps[1]['requirements'] if row['source_locator'] == '3/academic/2')
    diagnostic = next(item for item in academic['diagnostic_checks'] if item['key'] == 'label-comparison')
    assert diagnostic['status'] == 'partial' and diagnostic['evidence'] == [PAGE]
    assert all(item['status'] == 'partial' for item in academic['diagnostic_checks'])
    return True


if __name__ == '__main__':
    assert check_labels()
    print('Chemistry labels: school source, bounded mapping, calculations and viewed evidence verified.')
