"""Verify the bounded quadratic range task and source mapping."""
import hashlib
import json
import struct
from pathlib import Path
from quadratic_plot_history import ASSETS as PLOT_ASSETS
from quadratic_roots_history import ASSETS as ROOTS_ASSETS, before_quadratic_roots
from check_quadratic_range_history import PAGE,PREVIOUS,previous_page
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/middle-quadratic-range-extrema-2026-12-15.json'
PRIOR='docs/assessments/middle-linear-coefficients-2026-12-15.json'
WALK='docs/plans/curriculum-crosswalks/middle-math-functions-ce25.json'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_range(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='CE25-MATH-L4-FUN-QUA-03'
    assert (r['prior_record'],r['prior_sha256'])==(PRIOR,digest(PRIOR))
    source=read(PRIOR)['source']
    assert r['source']=={'url':source['url'],'sha256':source['sha256'],'pdf_pages':source['pdf_pages'],
        'file_page':60,'printed_page':57,'locator':'第四学段／内容要求／3.函数／(3)二次函数③',
        'original_school_url':source['original_school_url'],'original_download_complete':False}
    assert r['source']['sha256']=='01f4a577f991c4a5c63eaeeed22008c0e99172d0d8771b3636efcacea7e4d601'
    assert r['source_visually_reviewed'] is True
    assert hashlib.sha256(previous_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()==r['previous_page_sha256']==PREVIOUS
    walk=read(WALK)
    row=next(x for x in walk['requirements'] if x['id']==r['id'])
    assert walk['quadratic_range_review']==REVIEW and row['status']=='partial' and REVIEW in row['evidence']
    assert walk.get('coverage_percentage') is None and walk.get('attainment_claim') in (None,False)
    assert r['mapping']=={'status':'partial','other_requirements_upgraded':False,'student_attainment':False}
    assert r['scenes']=={'garden':{'a':-1,'h':6,'k':36,'intervals':[[2,4],[3,9],[7,10]]},
        'cost':{'a':1,'h':4,'k':20,'intervals':[[1,3],[2,6],[4,7]]}}
    current = local_file(ROOT,PAGE).read_bytes()
    resources = lesson_resources(ROOT,PAGE)
    if b'<!-- quadratic-roots:style:start -->' in current:
        resources -= ROOTS_ASSETS | PLOT_ASSETS
        current = before_quadratic_roots(current)
    assert r['resources']=={p:(hashlib.sha256(current).hexdigest() if p==PAGE else digest(p)) for p in sorted(resources)}
    assert (r['model_cases'],r['local_browser_passed'])==(9100,6)
    assert r['browser_test']=='tests/browser/middle-quadratic-range-extrema.spec.js'
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/quadratic-range-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4437,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    if 'publication' in r:
        pub=r['publication']
        assert len(pub['revision'])==40 and pub['actions_run']==49558930133 and pub['successful_jobs']==7
        assert pub['matching_public_resources']==len(r['resources'])==5 and pub['normal_public_browser_passed']==4
        assert pub['verified_public_resources']==143 and pub['site_files_modified'] is False
    return True


if __name__=='__main__':
    check_range()
    print('Quadratic range: source, previous page, bounded mapping and visuals checked.')
