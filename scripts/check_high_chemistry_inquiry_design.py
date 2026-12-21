"""Check the bounded high-school chemistry inquiry evidence and source."""
import hashlib
import json
import struct
from pathlib import Path
from check_high_chemistry_inquiry_history import PAGE,PREVIOUS,previous_page
from check_high_chemistry_property_history import prior_page, ASSETS
from check_high_chemistry_apparatus_history import ASSETS as APPARATUS_ASSETS
from inquiry_process_history import ASSETS as PROCESS_ASSETS
from check_physics_measurement_evidence import lesson_resources
from separation_balance_history import ASSETS as SEPARATION_ASSETS
from check_reference_topic_evidence import local_file

ROOT=Path(__file__).resolve().parents[1]
REVIEW='docs/assessments/high-chemistry-inquiry-design-2026-12-15.json'
WALK='docs/plans/curriculum-crosswalks/high-chemistry-inquiry-hs25-academic.json'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_inquiry(review=None):
    r=read(REVIEW) if review is None else review
    walk=read(WALK)
    assert r['id']=='HS25-CHEM-INQUIRY-AR-04'
    assert r['source']=={'url':walk['source_url'],'mirror':'https://qn1-next.xuetangonline.com/17742336741798.pdf',
        'sha256':'f731543b5cd3fe3dc95657d410ab92d91fe081b31045ee62693cdad8eebeef7f',
        'pdf_pages':108,'file_page':17,'printed_page':14,
        'locator':'五、课程内容／（一）必修课程／主题1的学业要求／第4条'}
    assert r['source_visually_reviewed'] is True
    assert hashlib.sha256(previous_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()==r['previous_page_sha256']==PREVIOUS
    row=next(x for x in walk['requirements'] if x['id']==r['id'])
    assert walk['inquiry_design_review']==REVIEW and row['status']=='partial' and REVIEW in row['evidence']
    assert [(x['key'],x['status']) for x in row['diagnostic_checks'][:2]]==[
        ('variable-control','partial'),('separation','partial')]
    other = row['diagnostic_checks'][2]
    assert other['key']=='other-experiments'
    assert other['status']=='partial' and walk['property_evidence_review'] in other['evidence']
    assert walk.get('coverage_percentage') is None and walk.get('attainment_claim') in (None,False)
    assert r['mapping']=={'status':'partial','other_requirements_upgraded':False,'student_attainment':False}
    assert r['tasks']==['temperature','size','salt','water']
    assert (r['model_combinations'],r['local_browser_passed'])==(510,6)
    assert r['browser_test']=='tests/browser/high-chemistry-inquiry-design.spec.js'
    historical_resources = lesson_resources(ROOT,PAGE) - ASSETS - APPARATUS_ASSETS - PROCESS_ASSETS - SEPARATION_ASSETS
    historical_digests = {p:digest(p) for p in sorted(historical_resources)}
    historical_digests[PAGE] = hashlib.sha256(prior_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert r['resources']==historical_digests
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/chem-inquiry-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4443,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    if 'publication' in r:
        p=r['publication']
        assert len(p['revision'])==40 and p['successful_jobs']==7 and p['matching_public_resources']==len(r['resources'])==7
        assert p['normal_public_browser_passed']==4 and p['verified_public_resources']==143
        assert p['site_files_modified'] is False
    return True


if __name__=='__main__':
    check_inquiry()
    print('High-school chemistry inquiry: source, history, bounded mapping and visuals checked.')
