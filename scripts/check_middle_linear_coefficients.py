"""Check source scope and bounded evidence for the linear coefficient activity."""
import hashlib
import json
import struct
from pathlib import Path

from check_linear_coefficients_history import previous_linear_page
from linear_equation_link_history import ASSETS as LINK_ASSETS
from linear_graph_history import ASSETS as GRAPH_ASSETS
from function_concepts_history import ASSETS as CONCEPT_ASSETS, before_function_concepts
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT = Path(__file__).resolve().parents[1]
PAGE = 'math/middle/linear-function.html'
REVIEW = 'docs/assessments/middle-linear-coefficients-2026-12-15.json'
PRIOR = 'docs/assessments/middle-inverse-function-boundary-materials-2026-12-12.json'
WALK = 'docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'


def digest(path):
    return hashlib.sha256(local_file(ROOT, path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT, path).read_text(encoding='utf-8'))


def check_coefficients(review=None):
    r = read(REVIEW) if review is None else review
    assert r['id'] == 'CE25-MATH-L4-FUN-LIN-01'
    assert (r['prior_record'], r['prior_sha256']) == (PRIOR, digest(PRIOR))
    source = read(PRIOR)['source_files']['current']
    assert r['source'] == {
        'url': source['url'], 'sha256': source['sha256'], 'pdf_pages': source['pdf_pages'],
        'file_pages': [59,60], 'printed_pages': [56,57],
        'locator': '第四学段／内容要求／3.函数／(2)一次函数①',
        'original_school_url': 'https://fxzx.qpedu.cn/wcm.files/upload/CMSfxzx/202603/202603180320047.pdf',
        'original_download_complete': False,
    }
    assert source['content_file_pages'] == [59,60]
    previous = previous_linear_page(local_file(ROOT, PAGE).read_bytes())
    assert r['previous_page_sha256'] == hashlib.sha256(previous).hexdigest() == '4973dac5842e75047e08a60930de097032b9bb192b8879fbf97239b51249c4ae'
    assert r['mapping'] == {'status':'partial','other_requirements_upgraded':False}
    assert r['activity'] == {
        'tank':{'points':[[1,10],[4,4]],'k':-2,'b':12,'domain':[0,6],'prediction':[5,2]},
        'fare':{'points':[[0,8],[4,20]],'k':3,'b':8,'domain':[0,8],'prediction':[6,26]},
        'fictional':True,'progress_changed':False,
    }
    walk = read(WALK)
    assert walk['linear_coefficients_review'] == REVIEW
    row = next(item for item in walk['requirements'] if item['id'] == r['id'])
    assert row['status'] == 'partial' and REVIEW in row['evidence']
    assert walk.get('coverage_percentage') is None and walk.get('attainment_claim') in (None, False)
    resources = lesson_resources(ROOT, PAGE)
    if (ROOT / PAGE).read_text().find('<!-- function-concepts:style:start -->') != -1:
        resources -= CONCEPT_ASSETS | GRAPH_ASSETS | LINK_ASSETS
        expected = {p: hashlib.sha256(before_function_concepts((ROOT / PAGE).read_text()).encode()).hexdigest()
                    if p == PAGE else digest(p) for p in resources}
    else:
        expected = {p: digest(p) for p in resources}
    assert r['resources'] == expected
    assert (r['browser_test'],r['local_browser_passed']) == ('tests/browser/middle-linear-coefficients.spec.js',8)
    assert [i['width'] for i in r['images']] == [1280,320]
    for image in r['images']:
        path = f"docs/assessments/evidence/linear-coefficients-{image['width']}.png"
        assert image['path'] == path and image['sha256'] == digest(path) and image['actually_viewed'] is True
        header = local_file(ROOT,path).read_bytes()[:24]
        assert header[:8] == b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0] == image['pixel_width'] == {1280:1040,320:284}[image['width']]
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check'] == {'command':'npm run check','exit':0,'browser_passed':4399,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={
        'revision':'d4a68e8f64c9c19ee547e6eae3a0d8e5fc827680','actions_run':'49510516650',
        'successful_jobs':7,'site_files_modified':False,'matching_public_resources':5,
        'normal_public_browser_passed':4,'verified_public_resources':143,
    }
    return True


if __name__ == '__main__':
    check_coefficients()
    print('Middle linear coefficients: source, history, bounded mapping and visuals checked.')
