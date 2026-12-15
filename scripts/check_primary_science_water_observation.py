"""Check the bounded water observation activity and its curriculum evidence."""
import hashlib
import json
import struct
from pathlib import Path

from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file
from check_water_observation_history import previous_water_page

ROOT=Path(__file__).resolve().parents[1]
PAGE='science/matter-changes.html'
REVIEW='docs/assessments/primary-science-water-observation-2026-12-15.json'
SOURCE='docs/assessments/primary-science-ce25-source-2026-12-12.json'
PRIOR='docs/assessments/primary-science-paper-box-materials-2026-12-12.json'
WALKS='docs/plans/curriculum-crosswalks/primary-science-grade12-matter-ce25'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_water(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='CE25-SCIENCE-G12-WATER-OBSERVATION'
    assert (r['source_record'],r['source_sha256'])==(SOURCE,digest(SOURCE))
    assert (r['prior_record'],r['prior_sha256'])==(PRIOR,digest(PRIOR))
    assert r['source']=={'url':'https://www.yeyulingfeng.com/449834.html','printed_page':19,
        'locator':'1.2／一至二年级／4','full_current_pdf_obtained':False,'school_attachment_status':403}
    source=read(SOURCE)
    assert source['reviewed_reproduction']==r['source']['url'] and source['full_current_pdf_obtained'] is False
    old=previous_water_page(local_file(ROOT,PAGE).read_bytes())
    prior=read(PRIOR)
    water=[f for f in prior['production_before'] if f['topic']=='water']
    hashes={item['sha256'] for f in water for item in f['files'] if item['path']==PAGE}
    assert hashes=={r['previous_page_sha256']}=={hashlib.sha256(old).hexdigest()}
    assert r['activity']=={
        'samples':{'A':{'color':'colorless','state':'liquid','odor':'teacher-no-obvious-odor'},
                   'B':{'color':'brown','state':'liquid','odor':'unrecorded'}},
        'comparison':'same-state-different-color','physical_observation':False,'progress_changed':False,
    }
    content=read(WALKS+'.json'); academic=read(WALKS+'-academic.json')
    for walk in (content,academic):
        assert walk['water_observation_review']==REVIEW
        assert walk['coverage_percentage'] is None and walk['attainment_claim'] is False
    row=content['requirements'][3]
    assert row['id']=='CE25-SCIENCE-G12-MATTER-4' and row['status']=='partial' and REVIEW in row['evidence']
    diagnostic=academic['requirements'][0]['diagnostic_checks'][1]
    assert diagnostic['key']=='air-water' and diagnostic['status']=='partial' and REVIEW in diagnostic['evidence']
    assert r['resources']=={p:digest(p) for p in lesson_resources(ROOT,PAGE)}
    assert (r['browser_test'],r['local_browser_passed'],r['related_browser_passed'],r['model_combinations'])==(
        'tests/browser/primary-science-water-observation.spec.js',6,18,64)
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/water-observation-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0]==image['pixel_width']=={1280:489,320:238}[image['width']]
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4391,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={
        'revision':'14e9075d254dfe0785f94ba29997ec88dcdc24aa','actions_run':'49495746708',
        'successful_jobs':7,'site_files_modified':False,'matching_public_resources':5,
        'normal_public_browser_passed':4,'verified_public_resources':143,
    }
    return True


if __name__=='__main__':
    check_water()
    print('Primary science water observation: history, source, bounded records and visuals checked.')
