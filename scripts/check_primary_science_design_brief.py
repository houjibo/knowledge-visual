"""Check the bounded design brief, source pages and previous lesson bytes."""
import hashlib
import json
import struct
from pathlib import Path

from check_design_brief_history import previous_page
from check_paper_trial_history import without_trial
from check_physics_measurement_evidence import lesson_resources
from check_reference_topic_evidence import local_file

ROOT=Path(__file__).resolve().parents[1]
PAGE='science/materials.html'
REVIEW='docs/assessments/primary-science-design-brief-2026-12-15.json'
SOURCE='docs/assessments/primary-science-ce25-source-2026-12-12.json'
PRIOR='docs/assessments/primary-science-air-observation-2026-12-15.json'
PAPER='docs/assessments/primary-science-paper-box-materials-2026-12-12.json'
WALK='docs/plans/curriculum-crosswalks/primary-science-grade34-engineering-ce25'


def digest(path):
    return hashlib.sha256(local_file(ROOT,path).read_bytes()).hexdigest()


def read(path):
    return json.loads(local_file(ROOT,path).read_text(encoding='utf-8'))


def check_brief(review=None):
    r=read(REVIEW) if review is None else review
    assert r['id']=='CE25-SCIENCE-G34-ENGINEERING-1-DESIGN-BRIEF'
    assert (r['source_record'],r['source_sha256'])==(SOURCE,digest(SOURCE))
    assert (r['prior_record'],r['prior_sha256'])==(PRIOR,digest(PRIOR))
    assert (r['paper_record'],r['paper_sha256'])==(PAPER,digest(PAPER))
    pages=read(PAPER)['reviewed_source_pages']
    assert r['source_pages']=={p:pages[p]['sha256'] for p in ('103','104')}
    old=hashlib.sha256(previous_page(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert old==r['previous_page_sha256']==read(PRIOR)['loaded_resources'][PAGE]
    assert r['mapping']=={'content':'partial','academic':'partial','question':'partial',
        'text_quality_assessed':False,'physical_work_observed':False,'interest_observed':False}
    assert r['activity']=={'sheets_cm':[[12,8],[14,10]],'cuts_cm':[1,2,3],
        'wall_cm':[1,2,3],'budget_cm2':[96,140],'dimension_cases':420,'rotation':True}
    content,academic=read(WALK+'.json'),read(WALK+'-academic.json')
    for walk in (content,academic):
        assert walk['design_brief_review']==REVIEW and walk['coverage_percentage'] is None
        assert walk['attainment_claim'] is False and walk['global_stage_mapping_complete'] is False
        row=walk['requirements'][0]
        assert row['status']=='partial' and PAGE in row['evidence'] and REVIEW in row['evidence']
    assert content['requirements'][0]['source_locator']=='13.1／三至四年级／1'
    question=academic['requirements'][0]['diagnostic_checks'][0]
    assert question['key']=='question' and question['status']=='partial' and REVIEW in question['evidence']
    assert content['summary']=={'verified':0,'partial':3,'missing':0,'unmapped':2,'not-applicable':0}
    names=lesson_resources(ROOT,PAGE)-{'science/assets/paper-box-trial-model.js','science/assets/paper-box-trial.js','science/assets/observation-record.css','science/assets/observation-record-model.js','science/assets/observation-record.js'}
    resources={p:digest(p) for p in names}
    resources[PAGE]=hashlib.sha256(without_trial(local_file(ROOT,PAGE).read_bytes())).hexdigest()
    assert r['resources']==resources
    assert (r['browser_test'],r['local_browser_passed'])==('tests/browser/primary-science-design-brief.spec.js',6)
    assert [i['width'] for i in r['images']]==[1280,320]
    for image in r['images']:
        path=f"docs/assessments/evidence/design-brief-{image['width']}.png"
        assert image['path']==path and image['sha256']==digest(path) and image['actually_viewed'] is True
        header=local_file(ROOT,path).read_bytes()[:24]
        assert header[:8]==b'\x89PNG\r\n\x1a\n'
        assert struct.unpack('>I',header[16:20])[0]==image['pixel_width']
    assert r['student_attainment'] is None and r['course_coverage_percentage'] is None
    assert r['full_check']=={'command':'npm run check','exit':0,'browser_passed':4425,
        'configuration_skipped':15,'development_pages_loaded':426,'release_pages_loaded':426}
    assert r['publication']=={'revision':'a40e5926cb80eb4353d3bbc739200df95ec85ff4',
        'actions_run':'49534342361','successful_jobs':7,'site_files_modified':False,
        'matching_public_resources':5,'normal_public_browser_passed':4,'verified_public_resources':143}
    return True


if __name__=='__main__':
    check_brief()
    print('Primary science design brief: source, history, mapping and visuals checked.')
